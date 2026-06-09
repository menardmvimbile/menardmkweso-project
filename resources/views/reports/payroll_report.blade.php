<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Lodge Executive - Payroll Report</title>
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
        .badge-info { background: #2668c0; }
        .badge-secondary { background: #888; }
        .footer { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 10px; color: #aaa; padding: 10px 0; }
        .section-title { font-size: 16px; font-weight: bold; margin-bottom: 15px; color: #1a1a1a; }
    </style>
</head>
<body>
    <div class="header">
        <h1>LODGE EXECUTIVE</h1>
        <p>Payroll Summary & Salaries Report</p>
        @if($pay_period)
            <p>Period: {{ $pay_period }}</p>
        @else
            <p>All Recorded Periods</p>
        @endif
    </div>

    <table class="summary-grid">
        <tr>
            <td class="summary-card">
                <div class="label">Total Basic Salary</div>
                <div class="value">Tsh {{ number_format($totals['total_basic']) }}</div>
            </td>
            <td class="summary-card">
                <div class="label">Total Allowances</div>
                <div class="value">Tsh {{ number_format($totals['total_allowances']) }}</div>
            </td>
            <td class="summary-card">
                <div class="label">Total Deductions</div>
                <div class="value">Tsh {{ number_format($totals['total_deductions']) }}</div>
            </td>
            <td class="summary-card" style="border-left: 2px solid #c9a84c;">
                <div class="label" style="color: #c9a84c; font-weight: bold;">Total Net Salary</div>
                <div class="value" style="color: #c9a84c;">Tsh {{ number_format($totals['total_net']) }}</div>
            </td>
        </tr>
    </table>

    <div class="section-title">Payroll Sheet</div>
    <table>
        <thead>
            <tr>
                <th>Employee</th>
                <th>Role</th>
                <th>Period</th>
                <th>Basic (Tsh)</th>
                <th>Allowances (Tsh)</th>
                <th>Deductions (Tsh)</th>
                <th>Net Salary (Tsh)</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($payroll as $p)
                <tr>
                    <td>
                        <strong>{{ $p->employee_name }}</strong><br>
                        <small>Prepared by: {{ $p->preparer->name ?? 'N/A' }}</small>
                    </td>
                    <td>{{ $p->employee_role }}</td>
                    <td>{{ $p->pay_period }}</td>
                    <td>{{ number_format($p->basic_salary) }}</td>
                    <td style="color: #52c078;">+{{ number_format($p->allowances) }}</td>
                    <td style="color: #e05252; vertical-align: top;">
                        -{{ number_format($p->deductions) }}
                        @if($p->health_insurance > 0 || $p->paye > 0 || $p->social_security > 0 || $p->other_deductions > 0)
                            <div style="font-size: 9px; color: #888; margin-top: 3px; line-height: 1.2;">
                                @if($p->health_insurance > 0) Ins ({{ number_format($p->health_insurance_percentage, 1) }}%): {{ number_format($p->health_insurance) }}<br> @endif
                                @if($p->paye > 0) PAYE ({{ number_format($p->paye_percentage, 1) }}%): {{ number_format($p->paye) }}<br> @endif
                                @if($p->social_security > 0) SS ({{ number_format($p->social_security_percentage, 1) }}%): {{ number_format($p->social_security) }}<br> @endif
                                @if($p->other_deductions > 0) Other: {{ number_format($p->other_deductions) }} @endif
                            </div>
                        @endif
                    </td>
                    <td style="font-weight: bold;">{{ number_format($p->net_salary) }}</td>
                    <td>
                        @if($p->status === 'paid')
                            <span class="badge badge-success">Paid</span>
                        @elseif($p->status === 'approved')
                            <span class="badge badge-info">Approved</span>
                        @else
                            <span class="badge badge-secondary">Draft</span>
                        @endif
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
