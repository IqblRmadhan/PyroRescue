<?php

namespace App\Http\Controllers;

use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class MidtransNotificationController extends Controller
{
    public function __invoke(Request $request, MidtransService $midtrans): JsonResponse
    {
        $payload = $request->all();
        abort_unless($midtrans->validSignature($payload), 403, 'Signature Midtrans tidak valid.');

        try {
            $midtrans->applyStatus($payload);
        } catch (Throwable $error) {
            report($error);
            return response()->json(['message' => 'Notifikasi belum dapat diproses.'], 422);
        }

        return response()->json(['received' => true]);
    }
}
