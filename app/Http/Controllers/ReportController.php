<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\Purchase;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function bookingStats(Request $request)
    {
        $startDate = $request->query('start_date', now()->subMonths(6)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $query = Booking::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);

        // Status distribution
        $stats = (clone $query)->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        // Revenue history by month
        $revenueHistory = (clone $query)->where('status', 'confirmed')
            ->select(
                DB::raw('sum(total_price) as total'),
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month")
            )
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->get();

        // Popular rooms
        $popularRooms = Room::withCount(['bookings' => function ($q) use ($startDate, $endDate) {
                $q->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            }])
            ->orderBy('bookings_count', 'desc')
            ->limit(5)
            ->get(['id', 'name', 'type', 'price_per_night', 'status']);

        // Total rooms for occupancy calc
        $totalRooms = Room::count();

        // Occupancy rate (confirmed bookings with active stays in period / total rooms)
        $occupiedRooms = Booking::where('status', 'confirmed')
            ->where('check_in', '<=', $endDate)
            ->where('check_out', '>=', $startDate)
            ->distinct('room_id')
            ->count('room_id');
        $occupancyRate = $totalRooms > 0 ? round(($occupiedRooms / $totalRooms) * 100, 1) : 0;

        // Previous period occupancy for comparison
        $periodDays = Carbon::parse($startDate)->diffInDays(Carbon::parse($endDate)) ?: 1;
        $prevStartDate = Carbon::parse($startDate)->subDays($periodDays)->toDateString();
        $prevEndDate = Carbon::parse($startDate)->subDay()->toDateString();

        $prevOccupiedRooms = Booking::where('status', 'confirmed')
            ->where('check_in', '<=', $prevEndDate)
            ->where('check_out', '>=', $prevStartDate)
            ->distinct('room_id')
            ->count('room_id');
        $prevOccupancyRate = $totalRooms > 0 ? round(($prevOccupiedRooms / $totalRooms) * 100, 1) : 0;
        $occupancyChange = round($occupancyRate - $prevOccupancyRate, 1);

        // Payment method breakdown (actual payments received in period)
        $paymentMethods = Payment::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->select('payment_method', DB::raw('count(*) as count'), DB::raw('sum(amount) as total'))
            ->groupBy('payment_method')
            ->get();

        // Total payments received
        $totalPaymentsReceived = Payment::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('amount');

        // Purchases / expenses in period
        $totalExpenses = Purchase::whereBetween('purchase_date', [$startDate, $endDate])
            ->sum('amount');

        // Expense breakdown by category
        $expenseCategories = Purchase::whereBetween('purchase_date', [$startDate, $endDate])
            ->select('category', DB::raw('count(*) as count'), DB::raw('sum(amount) as total'))
            ->groupBy('category')
            ->orderBy('total', 'desc')
            ->get();

        // Previous period revenue for trend
        $prevQuery = Booking::whereBetween('created_at', [$prevStartDate . ' 00:00:00', $prevEndDate . ' 23:59:59']);
        $prevRevenue = (clone $prevQuery)->where('status', 'confirmed')->sum('total_price');
        $currentRevenue = (clone $query)->where('status', 'confirmed')->sum('total_price');
        $revenueChange = $prevRevenue > 0 ? round((($currentRevenue - $prevRevenue) / $prevRevenue) * 100, 1) : 0;

        // Recent bookings for quick view
        $recentBookings = Booking::with('room')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get(['id', 'guest_name', 'room_id', 'check_in', 'check_out', 'total_price', 'status', 'created_at']);

        return response()->json([
            'status_distribution' => $stats,
            'revenue_history' => $revenueHistory,
            'popular_rooms' => $popularRooms,
            'payment_methods' => $paymentMethods,
            'expense_categories' => $expenseCategories,
            'recent_bookings' => $recentBookings,
            'general' => [
                'total_bookings' => (clone $query)->count(),
                'total_revenue' => $currentRevenue,
                'avg_booking_value' => (clone $query)->where('status', 'confirmed')->avg('total_price') ?: 0,
                'total_payments_received' => $totalPaymentsReceived,
                'total_expenses' => $totalExpenses,
                'net_income' => $totalPaymentsReceived - $totalExpenses,
                'occupancy_rate' => $occupancyRate,
                'occupancy_change' => $occupancyChange,
                'revenue_change' => $revenueChange,
                'total_rooms' => $totalRooms,
                'confirmed_bookings' => (clone $query)->where('status', 'confirmed')->count(),
                'cancelled_bookings' => (clone $query)->where('status', 'cancelled')->count(),
                'pending_bookings' => (clone $query)->where('status', 'pending')->count(),
            ]
        ]);
    }

    public function downloadPdf(Request $request)
    {
        $startDate = $request->query('start_date', now()->subMonths(1)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $bookings = Booking::with('room')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->orderBy('created_at', 'desc')
            ->get();

        $general = [
            'total_bookings' => $bookings->count(),
            'total_revenue' => $bookings->where('status', 'confirmed')->sum('total_price'),
            'avg_booking_value' => $bookings->where('status', 'confirmed')->avg('total_price') ?: 0,
        ];

        $pdf = Pdf::loadView('reports.booking_report', [
            'bookings' => $bookings,
            'general' => $general,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);

        return $pdf->download("lodge-executive-report-{$startDate}-to-{$endDate}.pdf");
    }
}
