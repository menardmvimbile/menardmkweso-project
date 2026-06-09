<?php

namespace App\Http\Controllers;

use App\Models\Payroll;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class PayrollController extends Controller
{
    public function downloadPdf(Request $request)
    {
        $payPeriod = $request->query('pay_period');

        $query = Payroll::with('preparer:id,name')
            ->orderBy('employee_name', 'asc');

        if ($payPeriod) {
            $query->where('pay_period', $payPeriod);
        }

        $payroll = $query->get();

        $totals = [
            'total_basic'      => $payroll->sum('basic_salary'),
            'total_allowances' => $payroll->sum('allowances'),
            'total_deductions' => $payroll->sum('deductions'),
            'total_net'        => $payroll->sum('net_salary'),
        ];

        $pdf = Pdf::loadView('reports.payroll_report', [
            'payroll'    => $payroll,
            'totals'     => $totals,
            'pay_period' => $payPeriod,
        ]);

        $filename = 'lodge-executive-payroll';
        if ($payPeriod) {
            $filename .= '-' . str_replace(' ', '-', strtolower($payPeriod));
        }
        $filename .= '.pdf';

        return $pdf->download($filename);
    }
    public function downloadExcel(Request $request)
    {
        $payPeriod = $request->query('pay_period');

        $query = Payroll::with('preparer:id,name')
            ->orderBy('employee_name', 'asc');

        if ($payPeriod) {
            $query->where('pay_period', $payPeriod);
        }

        $payroll = $query->get();

        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="lodge-payroll-' . ($payPeriod ? str_replace(' ', '-', strtolower($payPeriod)) : 'all') . '.csv"',
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0'
        ];

        $callback = function() use ($payroll) {
            $file = fopen('php://output', 'w');
            
            // CSV BOM to ensure Microsoft Excel opens UTF-8 characters correctly
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header Row
            fputcsv($file, [
                'Employee Name',
                'Role',
                'Pay Period',
                'Basic Salary (Tsh)',
                'Allowances (Tsh)',
                'Health Insurance %',
                'Health Insurance (Tsh)',
                'PAYE %',
                'PAYE (Tsh)',
                'Social Security %',
                'Social Security (Tsh)',
                'Other Deductions (Tsh)',
                'Total Deductions (Tsh)',
                'Net Salary (Tsh)',
                'Status',
                'Prepared By',
                'Notes',
                'Created At'
            ]);

            foreach ($payroll as $p) {
                fputcsv($file, [
                    $p->employee_name,
                    $p->employee_role,
                    $p->pay_period,
                    $p->basic_salary,
                    $p->allowances,
                    $p->health_insurance_percentage,
                    $p->health_insurance,
                    $p->paye_percentage,
                    $p->paye,
                    $p->social_security_percentage,
                    $p->social_security,
                    $p->other_deductions,
                    $p->deductions,
                    $p->net_salary,
                    ucfirst($p->status),
                    $p->preparer->name ?? 'N/A',
                    $p->notes ?? '',
                    $p->created_at->format('Y-m-d H:i:s')
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function downloadTemplate()
    {
        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="payroll-upload-template.csv"',
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0'
        ];

        $callback = function() {
            $file = fopen('php://output', 'w');
            
            // CSV BOM to ensure Microsoft Excel opens UTF-8 characters correctly
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header Row
            fputcsv($file, [
                'Employee Name',
                'Role',
                'Pay Period',
                'Basic Salary',
                'Allowances',
                'Health Insurance %',
                'PAYE %',
                'Social Security %',
                'Other Deductions',
                'Notes'
            ]);

            // Sample Row
            fputcsv($file, [
                'Jane Doe',
                'Receptionist',
                'May 2026',
                '500000.00',
                '45000.00',
                '3.0',
                '15.0',
                '5.0',
                '12000.00',
                'Example note: NHIF 3%, PAYE 15%, Social Security 5%'
            ]);

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120', // Max 5MB
        ]);

        $file = $request->file('file');
        $path = $file->getRealPath();

        $rows = [];
        if (($handle = fopen($path, 'r')) !== false) {
            // Check UTF-8 BOM and skip it if present
            $bom = fread($handle, 3);
            if ($bom !== "\xEF\xBB\xBF") {
                rewind($handle);
            }

            // Read header row
            $header = fgetcsv($handle);
            if (!$header || count($header) < 4) {
                fclose($handle);
                return response()->json(['message' => 'Invalid template format. Please download and use the provided template.'], 422);
            }

            $rowCount = 0;
            $successCount = 0;
            $errors = [];

            while (($row = fgetcsv($handle)) !== false) {
                $rowCount++;
                
                // Skip empty rows
                if (count(array_filter($row)) === 0) {
                    continue;
                }

                // Map elements
                $employeeName   = $row[0] ?? '';
                $role           = $row[1] ?? '';
                $payPeriod      = $row[2] ?? '';
                $basicSalary    = isset($row[3]) ? floatval(str_replace(',', '', $row[3])) : 0;
                $allowances     = isset($row[4]) ? floatval(str_replace(',', '', $row[4])) : 0;
                $healthPct      = isset($row[5]) ? floatval($row[5]) : 0;
                $payePct        = isset($row[6]) ? floatval($row[6]) : 0;
                $ssPct          = isset($row[7]) ? floatval($row[7]) : 0;
                $otherDeduction = isset($row[8]) ? floatval(str_replace(',', '', $row[8])) : 0;
                $notes          = $row[9] ?? '';

                if (empty($employeeName) || empty($role) || empty($payPeriod) || $basicSalary <= 0) {
                    $errors[] = "Row {$rowCount}: Missing required fields or basic salary is 0.";
                    continue;
                }

                try {
                    $healthVal = $basicSalary * ($healthPct / 100);
                    $payeVal   = $basicSalary * ($payePct / 100);
                    $ssVal     = $basicSalary * ($ssPct / 100);
                    $deductions = $healthVal + $payeVal + $ssVal + $otherDeduction;
                    $netSalary = $basicSalary + $allowances - $deductions;

                    Payroll::create([
                        'employee_name'               => $employeeName,
                        'employee_role'               => $role,
                        'pay_period'                  => $payPeriod,
                        'basic_salary'                => $basicSalary,
                        'allowances'                  => $allowances,
                        'health_insurance_percentage' => $healthPct,
                        'paye_percentage'             => $payePct,
                        'social_security_percentage'  => $ssPct,
                        'health_insurance'            => $healthVal,
                        'paye'                        => $payeVal,
                        'social_security'             => $ssVal,
                        'other_deductions'            => $otherDeduction,
                        'deductions'                  => $deductions,
                        'net_salary'                  => $netSalary,
                        'status'                      => 'draft',
                        'notes'                       => $notes ?: 'Imported via CSV template.',
                        'prepared_by'                 => $request->user()->id
                    ]);
                    $successCount++;
                } catch (\Exception $e) {
                    $errors[] = "Row {$rowCount}: Exception during database insert: " . $e->getMessage();
                }
            }

            fclose($handle);

            if ($successCount === 0 && count($errors) > 0) {
                return response()->json([
                    'message' => 'Upload failed. See errors for details.',
                    'errors'  => $errors
                ], 422);
            }

            return response()->json([
                'message' => "Successfully imported {$successCount} payroll entries.",
                'warnings' => count($errors) > 0 ? $errors : null
            ]);
        }

        return response()->json(['message' => 'Could not read CSV file.'], 500);
    }
    public function index(Request $request)
    {
        $query = Payroll::with('preparer:id,name')
            ->orderBy('created_at', 'desc');

        if ($request->filled('pay_period')) {
            $query->where('pay_period', $request->pay_period);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'employee_name'               => 'required|string|max:255',
            'employee_role'               => 'required|string|max:100',
            'pay_period'                  => 'required|string|max:20',
            'basic_salary'                => 'required|numeric|min:0',
            'allowances'                  => 'nullable|numeric|min:0',
            'health_insurance_percentage' => 'nullable|numeric|min:0|max:100',
            'paye_percentage'             => 'nullable|numeric|min:0|max:100',
            'social_security_percentage'  => 'nullable|numeric|min:0|max:100',
            'other_deductions'            => 'nullable|numeric|min:0',
            'notes'                       => 'nullable|string',
        ]);

        $basic = $data['basic_salary'];
        $data['allowances']                  = $data['allowances'] ?? 0;
        $data['health_insurance_percentage'] = $data['health_insurance_percentage'] ?? 0;
        $data['paye_percentage']             = $data['paye_percentage'] ?? 0;
        $data['social_security_percentage']  = $data['social_security_percentage'] ?? 0;
        $data['other_deductions']            = $data['other_deductions'] ?? 0;

        $data['health_insurance'] = $basic * ($data['health_insurance_percentage'] / 100);
        $data['paye']             = $basic * ($data['paye_percentage'] / 100);
        $data['social_security']  = $basic * ($data['social_security_percentage'] / 100);
        $data['deductions']       = $data['health_insurance'] + $data['paye'] + $data['social_security'] + $data['other_deductions'];
        $data['net_salary']       = $basic + $data['allowances'] - $data['deductions'];
        $data['prepared_by']      = $request->user()->id;
        $data['status']           = 'draft';

        $payroll = Payroll::create($data);

        return response()->json([
            'message' => 'Payroll entry created successfully',
            'data'    => $payroll->load('preparer:id,name'),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $payroll = Payroll::findOrFail($id);

        $data = $request->validate([
            'employee_name'               => 'sometimes|required|string|max:255',
            'employee_role'               => 'sometimes|required|string|max:100',
            'pay_period'                  => 'sometimes|required|string|max:20',
            'basic_salary'                => 'sometimes|required|numeric|min:0',
            'allowances'                  => 'nullable|numeric|min:0',
            'health_insurance_percentage' => 'nullable|numeric|min:0|max:100',
            'paye_percentage'             => 'nullable|numeric|min:0|max:100',
            'social_security_percentage'  => 'nullable|numeric|min:0|max:100',
            'other_deductions'            => 'nullable|numeric|min:0',
            'notes'                       => 'nullable|string',
            'status'                      => 'sometimes|in:draft,approved,paid',
        ]);

        if (
            isset($data['basic_salary']) || isset($data['allowances']) ||
            isset($data['health_insurance_percentage']) || isset($data['paye_percentage']) ||
            isset($data['social_security_percentage']) || isset($data['other_deductions'])
        ) {
            $basic      = $data['basic_salary']                 ?? $payroll->basic_salary;
            $allowances = $data['allowances']                   ?? $payroll->allowances;
            $health_pct = $data['health_insurance_percentage']  ?? $payroll->health_insurance_percentage;
            $paye_pct   = $data['paye_percentage']              ?? $payroll->paye_percentage;
            $ss_pct     = $data['social_security_percentage']   ?? $payroll->social_security_percentage;
            $other      = $data['other_deductions']             ?? $payroll->other_deductions;

            $data['health_insurance_percentage'] = $health_pct;
            $data['paye_percentage']             = $paye_pct;
            $data['social_security_percentage']  = $ss_pct;
            $data['other_deductions']            = $other;

            $data['health_insurance'] = $basic * ($health_pct / 100);
            $data['paye']             = $basic * ($paye_pct / 100);
            $data['social_security']  = $basic * ($ss_pct / 100);
            $data['deductions']       = $data['health_insurance'] + $data['paye'] + $data['social_security'] + $other;
            $data['net_salary']       = $basic + $allowances - $data['deductions'];
        }

        if (isset($data['status'])) {
            if ($data['status'] === 'approved' && !$payroll->approved_at) {
                $data['approved_at'] = now();
            }
            if ($data['status'] === 'paid' && !$payroll->paid_at) {
                $data['paid_at'] = now();
            }
        }

        $payroll->update($data);

        return response()->json([
            'message' => 'Payroll updated successfully',
            'data'    => $payroll->load('preparer:id,name'),
        ]);
    }

    public function destroy($id)
    {
        $payroll = Payroll::findOrFail($id);
        if ($payroll->status === 'paid') {
            return response()->json(['message' => 'Cannot delete a paid payroll entry'], 422);
        }
        $payroll->delete();
        return response()->json(['message' => 'Payroll entry deleted successfully']);
    }
}
