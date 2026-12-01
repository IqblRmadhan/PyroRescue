<?php

namespace App\Services;

use App\Models\Certificate;
use App\Models\CertificatePurchase;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class MidtransService
{
    public function createSnapTransaction(CertificatePurchase $purchase): string
    {
        $this->ensureConfigured();

        $response = $this->client()->post($this->snapBaseUrl().'/snap/v1/transactions', [
            'transaction_details' => [
                'order_id' => $purchase->order_id,
                'gross_amount' => $purchase->amount,
            ],
            'item_details' => [[
                'id' => 'CERT-L'.$purchase->level->level_number,
                'price' => $purchase->amount,
                'quantity' => 1,
                'name' => 'Sertifikat PyroRescue Level '.$purchase->level->level_number,
            ]],
            'customer_details' => [
                'first_name' => $purchase->recipient_name,
                'email' => $purchase->user->email,
            ],
            'callbacks' => [
                'finish' => route('certificates.index'),
            ],
        ])->throw()->json();

        $token = $response['token'] ?? null;
        if (! is_string($token) || $token === '') {
            throw new RuntimeException('Midtrans tidak mengembalikan token pembayaran.');
        }

        return $token;
    }

    public function status(string $orderId): array
    {
        $this->ensureConfigured();

        return $this->client()->get($this->apiBaseUrl().'/v2/'.$orderId.'/status')->throw()->json();
    }

    public function validSignature(array $payload): bool
    {
        $signature = $payload['signature_key'] ?? '';
        $source = ($payload['order_id'] ?? '').($payload['status_code'] ?? '')
            .($payload['gross_amount'] ?? '').config('services.midtrans.server_key');

        return is_string($signature) && hash_equals(hash('sha512', $source), $signature);
    }

    public function applyStatus(array $payload): CertificatePurchase
    {
        return DB::transaction(function () use ($payload) {
            $purchase = CertificatePurchase::query()
                ->where('order_id', $payload['order_id'] ?? '')
                ->lockForUpdate()
                ->firstOrFail();

            $reportedAmount = (int) round((float) ($payload['gross_amount'] ?? 0));
            if ($reportedAmount !== $purchase->amount) {
                throw new RuntimeException('Nominal transaksi Midtrans tidak sesuai.');
            }

            $status = $this->localStatus($payload);
            if ($purchase->status === 'paid' && $status !== 'refunded') {
                $status = 'paid';
            }

            $purchase->update([
                'status' => $status,
                'payment_type' => $payload['payment_type'] ?? $purchase->payment_type,
                'paid_at' => $status === 'paid' ? ($purchase->paid_at ?? now()) : $purchase->paid_at,
                'midtrans_response' => $payload,
            ]);

            if ($status === 'paid') {
                $this->issueCertificate($purchase);
            }

            return $purchase->fresh(['certificate']);
        });
    }

    private function issueCertificate(CertificatePurchase $purchase): Certificate
    {
        return Certificate::firstOrCreate(
            ['user_id' => $purchase->user_id, 'level_id' => $purchase->level_id],
            [
                'certificate_purchase_id' => $purchase->id,
                'certificate_number' => sprintf(
                    'PYRO-L%d-%s-%s',
                    $purchase->level->level_number,
                    now()->format('Y'),
                    Str::upper(Str::random(8))
                ),
                'verification_code' => (string) Str::uuid(),
                'recipient_name' => $purchase->recipient_name,
                'score' => $purchase->snapshot_score,
                'stars' => $purchase->snapshot_stars,
                'is_debug' => $purchase->is_debug,
                'level_completed_at' => $purchase->level_completed_at,
                'issued_at' => now(),
            ]
        );
    }

    private function localStatus(array $payload): string
    {
        $transaction = $payload['transaction_status'] ?? 'pending';
        $fraud = $payload['fraud_status'] ?? null;

        if ($transaction === 'settlement' || ($transaction === 'capture' && $fraud === 'accept')) {
            return 'paid';
        }
        if (in_array($transaction, ['deny', 'cancel', 'failure'], true)) {
            return 'failed';
        }
        if ($transaction === 'expire') {
            return 'expired';
        }
        if (in_array($transaction, ['refund', 'partial_refund'], true)) {
            return 'refunded';
        }

        return 'pending';
    }

    private function client(): PendingRequest
    {
        return Http::acceptJson()
            ->asJson()
            ->withBasicAuth((string) config('services.midtrans.server_key'), '')
            ->withOptions([
                'verify' => config('services.midtrans.ca_bundle') ?: true,
            ])
            ->timeout(20);
    }

    private function snapBaseUrl(): string
    {
        return config('services.midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';
    }

    private function apiBaseUrl(): string
    {
        return config('services.midtrans.is_production')
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }

    private function ensureConfigured(): void
    {
        if (! config('services.midtrans.server_key') || ! config('services.midtrans.client_key')) {
            throw new RuntimeException('Kunci Midtrans Sandbox belum dikonfigurasi.');
        }
    }
}
