<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Purchase extends Model
{
    protected $fillable = [
        'description', 'category', 'supplier', 'amount',
        'purchase_date', 'payment_method', 'reference_number',
        'notes', 'recorded_by',
    ];

    protected $casts = [
        'purchase_date' => 'date',
        'amount'        => 'decimal:2',
    ];

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
