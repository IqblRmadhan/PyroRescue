<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\CertificatePurchase;
use App\Models\Level;
use App\Models\UserLevelProgress;
use App\Services\MidtransService;
use App\Support\PlayerProgress;
use Barryvdh\DomPDF\Facade\Pdf;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\SvgWriter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;
use RuntimeException;
use Throwable;

class CertificateController extends Controller
{
    public function index(Request $request): View
    {
        $player = $request->user();
        abort_unless($player, 403);

        return view('certificates.index', [
            'player' => $player,
            'certificates' => $player->certificates()->with('level')->get()->keyBy('level.level_number'),
            'price' => (int) config('services.midtrans.certificate_price'),
            ...PlayerProgress::summary($player),
        ]);
    }

    public function checkout(Request $request, int $number): View|RedirectResponse
    {
        [$level, $result] = $this->certificateResult($request, $number);
        $certificate = $request->user()->certificates()->where('level_id', $level->id)->first();
        if ($certificate) {
            return redirect()->route('certificates.show', $certificate);
        }

        return view('certificates.checkout', [
            'level' => $level,
            'result' => $result,
            'price' => (int) config('services.midtrans.certificate_price'),
            'player' => $request->user(),
        ]);
    }

    public function store(Request $request, int $number, MidtransService $midtrans): View|RedirectResponse
    {
        [$level, $result] = $this->certificateResult($request, $number);
        $existing = $request->user()->certificates()->where('level_id', $level->id)->first();
        if ($existing) {
            return redirect()->route('certificates.show', $existing);
        }

        $data = $request->validate([
            'recipient_name' => ['required', 'string', 'min:3', 'max:100', 'confirmed'],
            'name_is_final' => ['accepted'],
        ], [
            'recipient_name.confirmed' => 'Konfirmasi nama sertifikat harus sama.',
            'name_is_final.accepted' => 'Konfirmasikan bahwa nama sertifikat sudah benar.',
        ]);

        $purchase = CertificatePurchase::create([
            'user_id' => $request->user()->id,
            'level_id' => $level->id,
            'order_id' => 'PYRO-'.now()->format('YmdHis').'-'.Str::upper(Str::random(8)),
            'recipient_name' => trim($data['recipient_name']),
            'amount' => (int) config('services.midtrans.certificate_price'),
            'snapshot_score' => $result['score'],
            'snapshot_stars' => $result['stars'],
            'level_completed_at' => $result['completed_at'],
            'is_debug' => $request->user()->isDebugAdmin(),
        ]);

        try {
            $purchase->load(['user', 'level']);
            $purchase->update(['snap_token' => $midtrans->createSnapTransaction($purchase)]);
        } catch (Throwable $error) {
            report($error);
            $purchase->update(['status' => 'failed']);

            return back()->withInput()->withErrors([
                'payment' => $error instanceof RuntimeException
                    ? $error->getMessage()
                    : 'Layanan pembayaran belum dapat dihubungi. Silakan coba lagi.',
            ]);
        }

        return view('certificates.payment', [
            'purchase' => $purchase,
            'clientKey' => config('services.midtrans.client_key'),
            'snapUrl' => config('services.midtrans.is_production')
                ? 'https://app.midtrans.com/snap/snap.js'
                : 'https://app.sandbox.midtrans.com/snap/snap.js',
        ]);
    }

    public function confirm(Request $request, CertificatePurchase $purchase, MidtransService $midtrans): JsonResponse
    {
        abort_unless($purchase->user_id === $request->user()->id, 403);

        try {
            $purchase = $midtrans->applyStatus($midtrans->status($purchase->order_id));
        } catch (Throwable $error) {
            report($error);

            return response()->json(['message' => 'Status pembayaran belum dapat diverifikasi.'], 422);
        }

        $certificate = $purchase->certificate
            ?? Certificate::where('user_id', $purchase->user_id)->where('level_id', $purchase->level_id)->first();

        return response()->json([
            'status' => $purchase->status,
            'redirect' => $certificate
                ? route('certificates.show', $certificate)
                : route('certificates.index'),
        ]);
    }

    public function show(Request $request, Certificate $certificate): View
    {
        abort_unless($certificate->user_id === $request->user()->id, 403);

        return view('certificates.show', $this->viewData($certificate));
    }

    public function download(Request $request, Certificate $certificate)
    {
        abort_unless($certificate->user_id === $request->user()->id, 403);

        return Pdf::loadView('certificates.pdf', $this->viewData($certificate))
            ->setPaper('a4', 'landscape')
            ->download($certificate->certificate_number.'.pdf');
    }

    public function verify(string $code): View
    {
        $certificate = Certificate::with(['level', 'purchase'])
            ->where('verification_code', $code)
            ->firstOrFail();

        return view('certificates.verify', $this->viewData($certificate));
    }

    private function certificateResult(Request $request, int $number): array
    {
        $user = $request->user();
        abort_unless($user, 403);
        abort_unless(in_array($number, [1, 2, 3], true), 404);
        $level = Level::where('level_number', $number)->firstOrFail();

        if ($user->isDebugAdmin()) {
            return [$level, ['score' => 100, 'stars' => 3, 'completed_at' => now()]];
        }

        $progress = UserLevelProgress::where('user_id', $user->id)
            ->where('level_id', $level->id)
            ->where('status', 'completed')
            ->first();
        abort_unless($progress, 403, 'Selesaikan level ini terlebih dahulu.');

        return [$level, [
            'score' => $progress->score,
            'stars' => $progress->stars,
            'completed_at' => $progress->completed_at ?? now(),
        ]];
    }

    private function viewData(Certificate $certificate): array
    {
        $certificate->loadMissing(['level', 'purchase']);
        $competencies = [
            1 => 'Variabel, perubahan nilai, dan operator penugasan Python',
            2 => 'Perulangan for, range(), dan pemanggilan fungsi',
            3 => 'Percabangan if/else dan penggabungan logika Python',
        ];
        $verificationUrl = route('certificates.verify', $certificate->verification_code);
        $qrCode = new QrCode(
            data: $verificationUrl,
            encoding: new Encoding('UTF-8'),
            errorCorrectionLevel: ErrorCorrectionLevel::Medium,
            size: 240,
            margin: 8,
        );

        return [
            'certificate' => $certificate,
            'competency' => $competencies[$certificate->level->level_number],
            'verificationUrl' => $verificationUrl,
            'qrCodeDataUri' => (new SvgWriter)->write($qrCode)->getDataUri(),
        ];
    }
}
