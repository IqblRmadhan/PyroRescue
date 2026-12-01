<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CertificatePurchase extends Model
{
    protected $fillable = [
        'user_id', 'level_id', 'order_id', 'recipient_name', 'amount',
        'snapshot_score', 'snapshot_stars', 'level_completed_at', 'is_debug',
        'status', 'snap_token', 'payment_type', 'paid_at', 'midtrans_response',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'snapshot_score' => 'integer',
            'snapshot_stars' => 'integer',
            'level_completed_at' => 'datetime',
            'is_debug' => 'boolean',
            'paid_at' => 'datetime',
            'midtrans_response' => 'array',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function level(): BelongsTo { return $this->belongsTo(Level::class); }
    public function certificate(): HasOne { return $this->hasOne(Certificate::class); }
}
