<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'type', 'price_per_night', 'capacity', 'description', 'status',
    ];

    protected $casts = [
        'price_per_night' => 'float',
        'capacity'        => 'integer',
    ];

    public function images()
    {
        return $this->hasMany(RoomImage::class)->orderByDesc('is_primary');
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
