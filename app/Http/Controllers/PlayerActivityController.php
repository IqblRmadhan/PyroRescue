<?php

namespace App\Http\Controllers;

use App\Models\Level;
use App\Models\UserLevelProgress;
use App\Support\PlayerProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlayerActivityController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user(), 401);
        abort_if($request->user()->isDebugAdmin(), 403);

        $data = $request->validate([
            'level' => ['required', 'integer', 'in:1,2,3'],
            'active_seconds' => ['required', 'integer', 'between:0,120'],
            'run_attempts' => ['required', 'integer', 'between:0,100'],
            'mistakes' => ['required', 'integer', 'between:0,100'],
            'hints' => ['required', 'integer', 'between:0,100'],
        ]);
        $number = (int) $data['level'];
        abort_unless(PlayerProgress::canPlay($request->user(), $number), 403);

        DB::transaction(function () use ($request, $data, $number) {
            $level = Level::where('level_number', $number)->firstOrFail();
            $progress = UserLevelProgress::query()->lockForUpdate()->firstOrNew([
                'user_id' => $request->user()->id,
                'level_id' => $level->id,
            ]);
            if (!$progress->exists || $progress->status === 'locked') {
                $progress->status = 'unlocked';
            }
            $progress->play_seconds = ($progress->play_seconds ?? 0) + (int) $data['active_seconds'];
            $progress->run_attempts = ($progress->run_attempts ?? 0) + (int) $data['run_attempts'];
            $progress->mistake_count = ($progress->mistake_count ?? 0) + (int) $data['mistakes'];
            $progress->hints_used = ($progress->hints_used ?? 0) + (int) $data['hints'];
            $progress->last_played_at = now();
            $progress->save();
        });

        return response()->json(['saved' => true]);
    }
}
