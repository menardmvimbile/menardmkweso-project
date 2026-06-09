<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Payment Receipt #{{ $payment->id }}</title>
    <style>
        body { 
            font-family: 'Courier New', Courier, monospace; 
            color: #000; 
            font-size: 11px; /* Suitable for 80mm thermal printers */
            margin: 0;
            padding: 5px;
            line-height: 1.3;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .text-left { text-align: left; }
        .font-bold { font-weight: bold; }
        
        .header { margin-bottom: 10px; }
        .logo-text { font-size: 16px; font-weight: bold; margin-bottom: 2px; }
        
        .divider { 
            border-top: 1px dashed #000; 
            margin: 8px 0; 
        }
        
        .row { width: 100%; clear: both; }
        .col-left { float: left; width: 45%; }
        .col-right { float: right; width: 55%; text-align: right; }
        
        .table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        .table th, .table td { padding: 4px 0; text-align: left; }
        .table th.amount, .table td.amount { text-align: right; }
        
        .total-section { margin-top: 10px; font-size: 13px; font-weight: bold; }
        
        .footer { text-align: center; margin-top: 15px; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header text-center">
        <div class="logo-text">MANGO EXECUTIVE LODGE</div>
        <div>18 Kilole Rd, Korogwe Mjini</div>
        <div>info@mangolodge.com</div>
        <div>Tel: +255 719053894</div>
    </div>

    <div class="text-center font-bold" style="margin: 10px 0; font-size: 13px;">
        PAYMENT RECEIPT
    </div>

    <div class="row">
        <div class="col-left">Receipt No:</div>
        <div class="col-right">RCT-{{ str_pad($payment->id, 6, '0', STR_PAD_LEFT) }}</div>
    </div>
    <div class="row">
        <div class="col-left">Date:</div>
        <div class="col-right">{{ \Carbon\Carbon::parse($payment->created_at)->format('d-M-Y H:i') }}</div>
    </div>
    <div class="row">
        <div class="col-left">Cashier:</div>
        <div class="col-right">{{ $payment->receiver ? substr($payment->receiver->name, 0, 15) : 'System' }}</div>
    </div>

    <div class="divider"></div>

    <div class="row">
        <div class="col-left">Guest Name:</div>
        <div class="col-right">{{ substr($payment->booking->guest_name, 0, 20) }}</div>
    </div>
    <div class="row">
        <div class="col-left">Booking Ref:</div>
        <div class="col-right">#{{ $payment->booking->id }}</div>
    </div>
    <div class="row">
        <div class="col-left">Room:</div>
        <div class="col-right">{{ $payment->booking->room ? $payment->booking->room->name : 'N/A' }}</div>
    </div>
    <div class="row">
        <div class="col-left">Check-In:</div>
        <div class="col-right">{{ \Carbon\Carbon::parse($payment->booking->check_in)->format('d-M-Y') }}</div>
    </div>
    <div class="row">
        <div class="col-left">Check-Out:</div>
        <div class="col-right">{{ \Carbon\Carbon::parse($payment->booking->check_out)->format('d-M-Y') }}</div>
    </div>

    <div class="divider"></div>

    <table class="table">
        <thead>
            <tr>
                <th style="border-bottom: 1px dashed #000;">Description</th>
                <th class="amount" style="border-bottom: 1px dashed #000;">Amount</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Accommodation</td>
                <td class="amount">{{ number_format($payment->amount, 0) }}</td>
            </tr>
            <tr>
                <td colspan="2" style="font-size: 10px; color: #333;">
                    Method: {{ str_replace('_', ' ', strtoupper($payment->payment_method)) }}<br>
                    @if($payment->transaction_reference)
                    Ref: {{ $payment->transaction_reference }}
                    @endif
                </td>
            </tr>
        </tbody>
    </table>

    <div class="divider"></div>

    <div class="row total-section">
        <div class="col-left">TOTAL PAID:</div>
        <div class="col-right">Tsh {{ number_format($payment->amount, 0) }}</div>
    </div>

    <div class="divider"></div>

    <div class="footer">
        <div>Thank you for your stay!</div>
        <div style="margin-top: 5px;">Powered by LODGE-IS</div>
    </div>
</body>
</html>
