<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserLevelProgress extends Model
{
    protected $table = 'user_level_progress';

    protected $fillable = [
        'user_id',
        'level_id',
        'status',
        'completed_at',
        'completed_challenges',
        'stars',
        'score',
        'play_seconds',
        'run_attempts',
        'mistake_count',
        'hints_used',
        'last_played_at',
        'level3_checkpoint',
    ];

    protected function casts(): array
    {
        return [
            'completed_at' => 'datetime',
            'completed_challenges' => 'integer',
            'stars' => 'integer',
            'score' => 'integer',
            'play_seconds' => 'integer',
            'run_attempts' => 'integer',
            'mistake_count' => 'integer',
            'hints_used' => 'integer',
            'last_played_at' => 'datetime',
            'level3_checkpoint' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function level(): BelongsTo
    {
        return $this->belongsTo(Level::class);
    }
}
