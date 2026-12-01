<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserLevelProgress;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class ResearchDataController extends Controller
{
    public function index(Request $request): View
    {
        abort_unless($request->user()?->isDebugAdmin(), 403);

        $players = User::query()
            ->where('is_admin', false)
            ->select('users.*')
            ->selectSub(function ($query) {
                $query->from('user_level_progress')
                    ->selectRaw('COALESCE(MAX(last_played_at), MAX(updated_at))')
                    ->whereColumn('user_level_progress.user_id', 'users.id');
            }, 'last_game_activity')
            ->selectSub(function ($query) {
                $query->from('user_level_progress')
                    ->selectRaw('COALESCE(SUM(score), 0)')
                    ->whereColumn('user_level_progress.user_id', 'users.id');
            }, 'total_score')
            ->selectSub(function ($query) {
                $query->from('user_level_progress')
                    ->selectRaw('COALESCE(SUM(play_seconds), 0)')
                    ->whereColumn('user_level_progress.user_id', 'users.id');
            }, 'total_play_seconds')
            ->with(['userLevelProgress.level'])
            // Peringkat pengujian: total skor tertinggi, lalu waktu bermain tersingkat.
            // Aktivitas dipakai sebagai pemecah nilai yang sama; akun belum bermain di akhir.
            ->orderByDesc('total_score')
            ->orderByRaw('last_game_activity IS NULL')
            ->orderBy('total_play_seconds')
            ->orderBy('last_game_activity')
            ->orderBy('id')
            ->paginate(50)
            ->through(fn (User $player) => $this->playerRow($player));

        return view('admin.research-data', [
            'player' => $request->user(),
            'playerName' => $request->user()->name,
            'isGuest' => false,
            'players' => $players,
        ]);
    }

    public function destroy(Request $request, User $player): RedirectResponse
    {
        abort_unless($request->user()?->isDebugAdmin(), 403);
        abort_if($player->is_admin || $player->is($request->user()), 403);

        $playerName = $player->name;
        $player->delete();

        return redirect()
            ->route('admin.research-data')
            ->with('status', "Akun {$playerName} dan seluruh progresnya berhasil dihapus.");
    }

    private function playerRow(User $player): array
    {
        $progressByLevel = $player->userLevelProgress
            ->filter(fn (UserLevelProgress $progress) => $progress->level)
            ->keyBy(fn (UserLevelProgress $progress) => $progress->level->level_number);
        $latestProgress = $player->userLevelProgress->sortByDesc('updated_at')->first();
        $levelNumber = $latestProgress?->level?->level_number;
        $checkpoint = $progressByLevel->get(3)?->level3_checkpoint ?? [];
        $level3Progress = $progressByLevel->get(3);
        $runAttempts = $player->userLevelProgress->sum('run_attempts');
        $hintsUsed = $player->userLevelProgress->sum('hints_used');
        if ($level3Progress) {
            $runAttempts += max(0, (int) ($checkpoint['attempts'] ?? 0) - $level3Progress->run_attempts);
            $hintsUsed += max(0, (int) ($checkpoint['hintsUsed'] ?? 0) - $level3Progress->hints_used);
        }
        $lastActivity = $player->userLevelProgress
            ->map(fn (UserLevelProgress $progress) => $progress->last_played_at ?? $progress->updated_at)
            ->sortDesc()
            ->first() ?? $player->created_at;

        return [
            'id' => $player->id,
            'name' => $player->name,
            'email' => $player->email,
            'level' => $levelNumber,
            'challenge' => $latestProgress?->status === 'completed'
                ? 4
                : ($latestProgress?->completed_challenges ?? 0) + ($latestProgress ? 1 : 0),
            'scores' => collect([1, 2, 3])->mapWithKeys(fn (int $number) => [
                $number => $progressByLevel->get($number)?->score,
            ])->all(),
            'play_seconds' => $player->userLevelProgress->sum('play_seconds'),
            'run_attempts' => $runAttempts,
            'mistakes' => $player->userLevelProgress->sum('mistake_count'),
            'hints' => $hintsUsed,
            'status' => match ($latestProgress?->status) {
                'completed' => 'Selesai',
                'unlocked' => 'Berjalan',
                'locked' => 'Terkunci',
                default => 'Belum bermain',
            },
            'last_activity' => $lastActivity,
        ];
    }
}
