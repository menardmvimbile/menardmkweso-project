<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Room;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $limit = $request->query('limit');
        $query = Booking::with(['room', 'payments.receiver'])->orderBy('created_at', 'desc');

        if ($limit) {
            $bookings = $query->limit((int)$limit)->get();
        } else {
            $bookings = $query->get();
        }

        return response()->json([
            'data' => $bookings
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'guest_name' => 'required|string|max:255',
            'guest_email' => 'nullable|email|max:255',
            'guest_phone' => 'required|string|max:50',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'total_price' => 'required|numeric',
            'special_requests' => 'nullable|string',
        ]);

        // Only check against confirmed bookings
        $conflict = Booking::where('room_id', $validated['room_id'])
            ->where('status', 'confirmed')
            ->where(function ($query) use ($validated) {
                $query->whereBetween('check_in', [$validated['check_in'], $validated['check_out']])
                      ->orWhereBetween('check_out', [$validated['check_in'], $validated['check_out']])
                      ->orWhere(function ($q) use ($validated) {
                          $q->where('check_in', '<=', $validated['check_in'])
                            ->where('check_out', '>=', $validated['check_out']);
                      });
            })->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'This room is fully occupied for the selected dates.'
            ], 422);
        }

        $isStaff = auth('sanctum')->check() && in_array(auth('sanctum')->user()->role, ['super_admin', 'admin', 'manager', 'accountant', 'cashier']);
        $status = 'pending';
        if ($isStaff && $request->has('status')) {
            $status = $request->input('status');
        }

        $validated['user_id'] = auth('sanctum')->check() ? auth('sanctum')->id() : null;
        $validated['status'] = $status;

        $booking = Booking::create($validated);

        if ($status === 'confirmed') {
            $room = Room::find($booking->room_id);
            if ($room) {
                $room->update(['status' => 'booked']);
            }

            // Cancel conflicting pending bookings
            $conflictingBookings = Booking::where('room_id', $booking->room_id)
                ->where('id', '!=', $booking->id)
                ->where('status', 'pending')
                ->where(function ($query) use ($booking) {
                    $query->whereBetween('check_in', [$booking->check_in, $booking->check_out])
                          ->orWhereBetween('check_out', [$booking->check_in, $booking->check_out])
                          ->orWhere(function ($q) use ($booking) {
                              $q->where('check_in', '<=', $booking->check_in)
                                ->where('check_out', '>=', $booking->check_out);
                          });
                })->get();

            $smsLogPath = storage_path('logs/sms.log');
            if (!file_exists(dirname($smsLogPath))) {
                mkdir(dirname($smsLogPath), 0755, true);
            }

            foreach ($conflictingBookings as $cb) {
                $cb->update(['status' => 'cancelled']);
                $message = "Dear {$cb->guest_name}, we regret to inform you that your booking request for Room '{$room->name}' from {$cb->check_in} to {$cb->check_out} has been declined. The room has been fully occupied and confirmed by another guest. Thank you for choosing Mango Executive Lodge.";
                $logEntry = "[" . date('Y-m-d H:i:s') . "] SMS to {$cb->guest_phone}: \"{$message}\"\n";
                file_put_contents($smsLogPath, $logEntry, FILE_APPEND);
            }
        }

        // Record payment if staff provided it
        if ($isStaff && $request->filled('payment_method') && $request->filled('payment_amount')) {
            \App\Models\Payment::create([
                'booking_id' => $booking->id,
                'amount' => $request->input('payment_amount'),
                'payment_method' => $request->input('payment_method'),
                'transaction_reference' => $request->input('transaction_reference'),
                'received_by' => auth('sanctum')->id(),
                'status' => 'completed',
            ]);
        }

        return response()->json([
            'message' => 'Booking created successfully',
            'data' => $booking->load(['room', 'payments.receiver'])
        ], 201);
    }

    public function updateStatus(Request $request, $id)
    {
        $booking = Booking::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:pending,confirmed,cancelled'
        ]);

        $booking->update(['status' => $validated['status']]);

        if ($validated['status'] === 'confirmed') {
            // 1. Update the room status to booked
            $room = Room::find($booking->room_id);
            if ($room) {
                $room->update(['status' => 'booked']);
            }

            // 2. Find all OTHER overlapping pending bookings for this same room
            $conflictingBookings = Booking::where('room_id', $booking->room_id)
                ->where('id', '!=', $booking->id)
                ->where('status', 'pending')
                ->where(function ($query) use ($booking) {
                    $query->whereBetween('check_in', [$booking->check_in, $booking->check_out])
                          ->orWhereBetween('check_out', [$booking->check_in, $booking->check_out])
                          ->orWhere(function ($q) use ($booking) {
                              $q->where('check_in', '<=', $booking->check_in)
                                ->where('check_out', '>=', $booking->check_out);
                          });
                })->get();

            // 3. Cancel conflicting bookings and notify the guests via SMS (log)
            $smsLogPath = storage_path('logs/sms.log');
            if (!file_exists(dirname($smsLogPath))) {
                mkdir(dirname($smsLogPath), 0755, true);
            }

            foreach ($conflictingBookings as $cb) {
                $cb->update(['status' => 'cancelled']);
                
                $message = "Dear {$cb->guest_name}, we regret to inform you that your booking request for Room '{$room->name}' from {$cb->check_in} to {$cb->check_out} has been declined. The room has been fully occupied and confirmed by another guest. Thank you for choosing Mango Executive Lodge.";
                
                $logEntry = "[" . date('Y-m-d H:i:s') . "] SMS to {$cb->guest_phone}: \"{$message}\"\n";
                file_put_contents($smsLogPath, $logEntry, FILE_APPEND);
                \Illuminate\Support\Facades\Log::info("SMS notification sent to cancelled booking: " . $cb->id);
            }

            // 4. Send success SMS to the approved guest
            $successMessage = "Dear {$booking->guest_name}, your booking request for Room '{$room->name}' from {$booking->check_in} to {$booking->check_out} has been APPROVED and CONFIRMED. We look forward to welcoming you! - Mango Executive Lodge.";
            $logEntrySuccess = "[" . date('Y-m-d H:i:s') . "] SMS to {$booking->guest_phone}: \"{$successMessage}\"\n";
            file_put_contents($smsLogPath, $logEntrySuccess, FILE_APPEND);
        } else if ($validated['status'] === 'cancelled') {
            // If cancelled, reset room status if there is no other confirmed booking
            $room = Room::find($booking->room_id);
            if ($room) {
                $hasConfirmed = Booking::where('room_id', $room->id)
                    ->where('status', 'confirmed')
                    ->where('check_out', '>=', date('Y-m-d'))
                    ->exists();
                if (!$hasConfirmed) {
                    $room->update(['status' => 'available']);
                }
            }
        }

        return response()->json([
            'message' => 'Booking status updated successfully',
            'data' => $booking
        ]);
    }
}
