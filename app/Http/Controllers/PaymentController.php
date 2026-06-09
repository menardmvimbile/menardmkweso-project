<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\Room;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index()
    {
        $payments = Payment::with(['booking.room', 'receiver'])->orderBy('created_at', 'desc')->get();
        return response()->json([
            'data' => $payments
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'booking_id' => 'required|exists:bookings,id',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'required|string|in:cash,card,mobile_money,bank_transfer',
            'transaction_reference' => 'nullable|string|max:255',
        ]);

        $booking = Booking::findOrFail($validated['booking_id']);

        $payment = Payment::create([
            'booking_id' => $validated['booking_id'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'transaction_reference' => $validated['transaction_reference'] ?? null,
            'received_by' => auth('sanctum')->id(),
            'status' => 'completed',
        ]);

        // Automatically confirm booking if it is pending or cancelled
        if ($booking->status !== 'confirmed') {
            $booking->update(['status' => 'confirmed']);
            
            $room = Room::find($booking->room_id);
            if ($room) {
                $room->update(['status' => 'booked']);
            }

            // Find conflicting bookings and cancel them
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

            // Send success SMS to the approved guest
            if ($room) {
                $successMessage = "Dear {$booking->guest_name}, your booking request for Room '{$room->name}' from {$booking->check_in} to {$booking->check_out} has been APPROVED and CONFIRMED. Payment of Tsh{$validated['amount']} received. We look forward to welcoming you! - Mango Executive Lodge.";
                $logEntrySuccess = "[" . date('Y-m-d H:i:s') . "] SMS to {$booking->guest_phone}: \"{$successMessage}\"\n";
                file_put_contents($smsLogPath, $logEntrySuccess, FILE_APPEND);
            }
        }

        return response()->json([
            'message' => 'Payment recorded successfully',
            'data' => $payment->load(['booking.room', 'receiver'])
        ], 201);
    }

    public function downloadReceipt($id)
    {
        $payment = Payment::with(['booking.room', 'receiver'])->findOrFail($id);
        
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.payment_receipt', [
            'payment' => $payment
        ]);

        // Set paper size for 80mm thermal printer (width: 80mm = ~226.77pt, height: auto/long = ~600pt)
        $customPaper = array(0, 0, 226.77, 650);
        $pdf->setPaper($customPaper, 'portrait');

        return $pdf->download("receipt-{$payment->transaction_reference}-{$payment->id}.pdf");
    }
}
