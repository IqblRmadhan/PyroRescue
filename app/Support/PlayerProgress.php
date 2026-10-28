<?php

namespace App\Support;

use App\Models\User;

class PlayerProgress
{
    public static function summary(?User $user): array
    {
        $records = $user?->userLevelProgress()->with('level')->get()->keyBy('level.level_number');
        $levels = [];
        $previousCompleted = true;
        foreach ([1 => 4, 2 => 4, 3 => 4] as $number => $totalChallenges) {
            $record = $records?->get($number);
            $completed = $record?->status === 'completed';
            $levels[$number] = [
                'unlocked' => $user ? ($user->isDebugAdmin() || $previousCompleted) : $number === 1,
                'completed' => $completed,
                'challenges' => $completed ? $totalChallenges : ($record?->completed_challenges ?? 0),
                'total_challenges' => $totalChallenges,
                'stars' => $completed ? min(3, $record?->stars ?? 0) : 0,
                // Catatan lama sudah memiliki 3 bintang sebelum kolom nilai ditambahkan.
                'score' => ($record?->score ?? 0) ?: ($completed && $record->stars === 3 ? 100 : 0),
                'playable' => true,
            ];
            $previousCompleted = $previousCompleted && $completed;
        }
        $achievements = [
            ['key' => 'water', 'title' => 'Variabel Pertama', 'description' => 'Selesaikan Challenge 1 Level 1: simpan nilai dengan isi_air = 3.', 'earned' => $levels[1]['challenges'] >= 1],
            ['key' => 'post', 'title' => 'Operator Gabungan', 'description' => 'Selesaikan Challenge 2 Level 1: perbarui nilai dengan isi_air += 2.', 'earned' => $levels[1]['challenges'] >= 2],
            ['key' => 'supply', 'title' => 'Ahli Penugasan', 'description' => 'Tuntaskan Level 1 dengan menerapkan variabel dan penugasan nilai.', 'earned' => $levels[1]['completed']],
            ['key' => 'spark', 'title' => 'Pemanggil Fungsi', 'description' => 'Selesaikan Challenge 1 Level 2: panggil semprot() sebagai aksi dalam kode.', 'earned' => $levels[2]['challenges'] >= 1],
            ['key' => 'loop', 'title' => 'Pengguna for', 'description' => 'Selesaikan Challenge 2 Level 2 dengan for dan range(4).', 'earned' => $levels[2]['challenges'] >= 2],
            ['key' => 'shield', 'title' => 'Ahli Perulangan', 'description' => 'Tuntaskan Level 2 dengan menggabungkan variabel dan perulangan.', 'earned' => $levels[2]['completed']],
            ['key' => 'habitat', 'title' => 'Pembaca Kondisi', 'description' => 'Selesaikan Challenge 1 Level 3 dengan if dan else.', 'earned' => $levels[3]['challenges'] >= 1],
            ['key' => 'branch', 'title' => 'Penyusun Percabangan', 'description' => 'Selesaikan Challenge 3 Level 3 dengan percabangan bersarang.', 'earned' => $levels[3]['challenges'] >= 3],
            ['key' => 'rescue', 'title' => 'Arsitek Logika Python', 'description' => 'Tuntaskan Level 3 dengan kondisi, percabangan, dan perulangan.', 'earned' => $levels[3]['completed']],
        ];
        foreach ([1 => 2, 2 => 5, 3 => 8] as $number => $index) {
            $score = $levels[$number]['score'];
            $achievements[$index]['tier'] = $score < 70 ? 'Tuntas' : ($score < 85 ? 'Perunggu' : ($score < 100 ? 'Perak' : 'Emas'));
        }
        return [
            'levels' => $levels,
            'achievements' => $achievements,
            'completedLevels' => count(array_filter($levels, fn ($level) => $level['completed'])),
            'totalStars' => array_sum(array_column($levels, 'stars')),
            'earnedAchievements' => count(array_filter($achievements, fn ($achievement) => $achievement['earned'])),
        ];
    }

    public static function canPlay(User $user, int $number): bool
    {
        return self::summary($user)['levels'][$number]['unlocked'] ?? false;
    }
}
