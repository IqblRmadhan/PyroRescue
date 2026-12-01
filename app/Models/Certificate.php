<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = [
        'user_id', 'level_id', 'certificate_purchase_id', 'certificate_number',
        'verification_code', 'recipient_name', 'score', 'stars', 'is_debug',
        'level_completed_at', 'issued_at',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
            'stars' => 'integer',
            'is_debug' => 'boolean',
            'level_completed_at' => 'datetime',
            'issued_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function level(): BelongsTo { return $this->belongsTo(Level::class); }
    public function purchase(): BelongsTo { return $this->belongsTo(CertificatePurchase::class, 'certificate_purchase_id'); }
}
