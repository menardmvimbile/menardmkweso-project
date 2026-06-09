<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Lodge Executive - Performance Report</title>
    <style>
        body { font-family: 'Helvetica', sans-serif; color: #333; line-height: 1.5; font-size: 12px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #c9a84c; padding-bottom: 10px; }
        .header h1 { color: #c9a84c; margin: 0; font-size: 24px; }
        .header p { margin: 5px 0; color: #666; }
        .summary-grid { margin-bottom: 30px; width: 100%; border-collapse: collapse; }
        .summary-card { padding: 15px; border: 1px solid #eee; background: #fafafa; }
        .summary-card .label { font-size: 10px; color: #888; text-transform: uppercase; margin-bottom: 5px; }
        .summary-card .value { font-size: 18px; font-weight: bold; color: #1a1a1a; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #f5f5f5; color: #333; text-align: left; padding: 10px; border-bottom: 1px solid #ddd; font-size: 11px; }
        td { padding: 10px; border-bottom: 1px solid #eee; }
        .badge { padding: 3px 8px; border-radius: 4px; font-size: 10px; color: white; text-transform: uppercase; }
        .badge-success { background: #52c078; }
        .badge-warning { background: #c9a84c; }
        .badge-danger { background: #e05252; }
        .footer { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 10px; color: #aaa; padding: 10px 0; }
        .section-title { font-size: 16px; font-weight: bold; margin-bottom: 15px; color: #1a1a1a; }
    </style>
</head>
<body>
    <div class="header">
        <h1>LODGE EXECUTIVE</h1>
        <p>Performance & Bookings Report</p>
        <p>Range: {{ $start_date }} to {{ $end_date }}</p>
    </div>

    <table class="summary-grid">
        <tr>
            <td class="summary-card">
                <div class="label">Total Revenue</div>
                <div class="value">Tsh {{ number_format($general['total_revenue']) }}</div>
            </td>
            <td class="summary-card">
                <div class="label">Total Bookings</div>
                <div class="value">{{ $general['total_bookings'] }}</div>
            </td>
            <td class="summary-card">
                <div class="label">Avg. Value</div>
                <div class="value">Tsh {{ number_format($general['avg_booking_value']) }}</div>
            </td>
        </tr>
    </table>

    <div class="section-title">Recent Bookings</div>
    <table>
        <thead>
            <tr>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Amount</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($bookings as $b)
                <tr>
                    <td>
                        <strong>{{ $b->guest_name }}</strong><br>
                        <small>{{ $b->guest_email }}</small>
                    </td>
                    <td>{{ $b->room->name ?? 'N/A' }}</td>
                    <td>{{ $b->check_in }}</td>
                    <td>{{ $b->check_out }}</td>
                    <td>Tsh {{ number_format($b->total_price) }}</td>
                    <td>
                        <span class="badge badge-{{ $b->status === 'confirmed' ? 'success' : ($b->status === 'pending' ? 'warning' : 'danger') }}">
                            {{ $b->status }}
                        </span>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Generated on {{ date('Y-m-d H:i:s') }} | Lodge Executive Management System
    </div>
</body>
</html>
