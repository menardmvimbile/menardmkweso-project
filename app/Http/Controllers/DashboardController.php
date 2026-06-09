<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Room;
use App\Models\News;
use App\Models\Setting;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats()
    {
        $visitorSetting = Setting::where('key', 'website_visitor_count')->first();
        $maintenanceSetting = Setting::where('key', 'website_maintenance_mode')->first();

        return response()->json([
            'total_rooms' => Room::count(),
            'available_rooms' => Room::where('status', 'available')->count(),
            'total_bookings' => Booking::count(),
            'pending_bookings' => Booking::where('status', 'pending')->count(),
            'total_revenue' => Booking::where('status', 'confirmed')->sum('total_price'),
            'total_news' => News::count(),
            'visitor_count' => $visitorSetting ? (int)$visitorSetting->value : 0,
            'website_maintenance_mode' => $maintenanceSetting ? $maintenanceSetting->value : 'inactive',
        ]);
    }
}
