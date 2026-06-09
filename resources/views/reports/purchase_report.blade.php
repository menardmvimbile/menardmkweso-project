<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Purchase Report</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            margin: 0;
            padding: 0;
            font-size: 11px;
            line-height: 1.4;
        }
        .header {
            margin-bottom: 25px;
            border-bottom: 2px solid #c9a84c;
            padding-bottom: 12px;
        }
        .header h1 {
            font-size: 22px;
            margin: 0;
            color: #111;
            font-weight: 600;
        }
        .header p {
            margin: 4px 0 0 0;
            color: #666;
            font-size: 12px;
        }
        .meta {
            margin-bottom: 20px;
            background-color: #faf9f5;
            border: 1px solid #eee;
            border-radius: 4px;
            padding: 10px 15px;
        }
        .meta table {
            width: 100%;
        }
        .meta td {
            font-size: 11px;
            color: #555;
            padding: 2px 0;
        }
        .meta strong {
            color: #111;
        }
        .report-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
        }
        .report-table th {
            background-color: #f5f5f5;
            border-bottom: 2px solid #ddd;
            color: #111;
            font-weight: bold;
            text-align: left;
            padding: 8px 10px;
            font-size: 10px;
            text-transform: uppercase;
        }
        .report-table td {
            border-bottom: 1px solid #eee;
            padding: 8px 10px;
            vertical-align: top;
        }
        .amount-col {
            text-align: right;
            font-family: 'Courier New', Courier, monospace;
            font-weight: bold;
        }
        .summary-box {
            float: right;
            width: 250px;
            margin-top: 10px;
            border-top: 2px solid #111;
            padding-top: 8px;
        }
        .summary-box table {
            width: 100%;
        }
        .summary-box td {
            padding: 4px 0;
            font-size: 12px;
        }
        .summary-box .total-label {
            font-weight: bold;
            color: #111;
        }
        .summary-box .total-value {
            text-align: right;
            font-weight: bold;
            font-size: 14px;
            color: #c9a84c;
            font-family: 'Courier New', Courier, monospace;
        }
        .footer {
            position: fixed;
            bottom: 20px;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 9px;
            color: #999;
            border-top: 1px solid #eee;
            padding-top: 8px;
        }
        .badge {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 100px;
            font-size: 9px;
            font-weight: bold;
            text-transform: capitalize;
        }
        .badge-supplies { background-color: #e8f5e9; color: #2e7d32; }
        .badge-maintenance { background-color: #fff3e0; color: #ef6c00; }
        .badge-utilities { background-color: #e3f2fd; color: #1565c0; }
        .badge-equipment { background-color: #f3e5f5; color: #6a1b9a; }
        .badge-other { background-color: #eceff1; color: #37474f; }
    </style>
</head>
<body>

    <div class="header">
        <h1>LODGE EXECUTIVE - PURCHASES REPORT</h1>
        <p>Generated on {{ date('F d, Y \a\t h:i A') }}</p>
    </div>

    <div class="meta">
        <table>
            <tr>
                <td><strong>Report Category:</strong> {{ $category ? ucfirst($category) : 'All Categories' }}</td>
                <td style="text-align: right;"><strong>Date Range:</strong> 
                    @if($from && $to)
                        {{ date('M d, Y', strtotime($from)) }} to {{ date('M d, Y', strtotime($to)) }}
                    @elseif($from)
                        From {{ date('M d, Y', strtotime($from)) }} onwards
                    @elseif($to)
                        Until {{ date('M d, Y', strtotime($to)) }}
                    @else
                        All recorded purchases
                    @endif
                </td>
            </tr>
        </table>
    </div>

    <table class="report-table">
        <thead>
            <tr>
                <th style="width: 15%;">Date</th>
                <th style="width: 15%;">Category</th>
                <th style="width: 35%;">Description</th>
                <th style="width: 15%;">Supplier</th>
                <th style="width: 10%;">Method</th>
                <th style="width: 10%; text-align: right;">Amount (Tsh)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($purchases as $p)
                <tr>
                    <td>{{ date('Y-m-d', strtotime($p->purchase_date)) }}</td>
                    <td>
                        <span class="badge badge-{{ $p->category }}">{{ $p->category }}</span>
                    </td>
                    <td>
                        <strong>{{ $p->description }}</strong>
                        @if($p->notes)
                            <div style="font-size: 9px; color: #777; margin-top: 2px;">{{ $p->notes }}</div>
                        @endif
                    </td>
                    <td>{{ $p->supplier ?? 'N/A' }}</td>
                    <td style="text-transform: capitalize;">{{ str_replace('_', ' ', $p->payment_method) }}</td>
                    <td class="amount-col">{{ number_format($p->amount, 2) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align: center; color: #888; padding: 20px;">No purchases recorded matching filters.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="summary-box">
        <table>
            <tr>
                <td class="total-label">GRAND TOTAL:</td>
                <td class="total-value">Tsh {{ number_format($totalAmount, 2) }}</td>
            </tr>
        </table>
    </div>

    <div class="footer">
        Lodge-IS Management System &bull; Confidential &bull; Page 1 of 1
    </div>

</body>
</html>
