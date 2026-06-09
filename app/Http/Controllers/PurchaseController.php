<?php

namespace App\Http\Controllers;

use App\Models\Purchase;
use Illuminate\Http\Request;

class PurchaseController extends Controller
{
    public function downloadPdf(Request $request)
    {
        $query = Purchase::with('recorder:id,name')
            ->orderBy('purchase_date', 'desc');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }
        if ($request->filled('from')) {
            $query->whereDate('purchase_date', '>=', $request->from);
        }
        if ($request->filled('to')) {
            $query->whereDate('purchase_date', '<=', $request->to);
        }

        $purchases = $query->get();
        $totalAmount = $purchases->sum('amount');

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.purchase_report', [
            'purchases'   => $purchases,
            'totalAmount' => $totalAmount,
            'category'    => $request->category,
            'from'        => $request->from,
            'to'          => $request->to,
        ]);

        $filename = 'lodge-purchase-report.pdf';
        return $pdf->download($filename);
    }

    public function downloadExcel(Request $request)
    {
        $query = Purchase::with('recorder:id,name')
            ->orderBy('purchase_date', 'desc');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }
        if ($request->filled('from')) {
            $query->whereDate('purchase_date', '>=', $request->from);
        }
        if ($request->filled('to')) {
            $query->whereDate('purchase_date', '<=', $request->to);
        }

        $purchases = $query->get();

        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="lodge-purchases-' . date('Ymd') . '.csv"',
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0'
        ];

        $callback = function() use ($purchases) {
            $file = fopen('php://output', 'w');
            
            // CSV BOM to ensure Microsoft Excel opens UTF-8 characters correctly
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header Row
            fputcsv($file, [
                'Purchase Date',
                'Category',
                'Description',
                'Supplier',
                'Amount (Tsh)',
                'Payment Method',
                'Reference Number',
                'Recorded By',
                'Notes',
                'Created At'
            ]);

            foreach ($purchases as $p) {
                fputcsv($file, [
                    $p->purchase_date,
                    ucfirst($p->category),
                    $p->description,
                    $p->supplier ?? 'N/A',
                    $p->amount,
                    ucfirst(str_replace('_', ' ', $p->payment_method)),
                    $p->reference_number ?? 'N/A',
                    $p->recorder->name ?? 'N/A',
                    $p->notes ?? '',
                    $p->created_at->format('Y-m-d H:i:s')
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function index(Request $request)
    {
        $query = Purchase::with('recorder:id,name')
            ->orderBy('purchase_date', 'desc');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }
        if ($request->filled('from')) {
            $query->whereDate('purchase_date', '>=', $request->from);
        }
        if ($request->filled('to')) {
            $query->whereDate('purchase_date', '<=', $request->to);
        }

        $purchases = $query->paginate(20);

        $total = Purchase::when($request->filled('from'), fn($q) => $q->whereDate('purchase_date', '>=', $request->from))
            ->when($request->filled('to'), fn($q) => $q->whereDate('purchase_date', '<=', $request->to))
            ->sum('amount');

        return response()->json([
            'data'  => $purchases,
            'total' => $total,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'description'      => 'required|string|max:255',
            'category'         => 'required|in:supplies,maintenance,utilities,equipment,other',
            'supplier'         => 'nullable|string|max:255',
            'amount'           => 'required|numeric|min:0',
            'purchase_date'    => 'required|date',
            'payment_method'   => 'required|in:cash,bank_transfer,cheque,mobile_money',
            'reference_number' => 'nullable|string|max:100',
            'notes'            => 'nullable|string',
        ]);

        $data['recorded_by'] = $request->user()->id;

        $purchase = Purchase::create($data);

        return response()->json([
            'message' => 'Purchase recorded successfully',
            'data'    => $purchase->load('recorder:id,name'),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $purchase = Purchase::findOrFail($id);

        $data = $request->validate([
            'description'      => 'sometimes|required|string|max:255',
            'category'         => 'sometimes|required|in:supplies,maintenance,utilities,equipment,other',
            'supplier'         => 'nullable|string|max:255',
            'amount'           => 'sometimes|required|numeric|min:0',
            'purchase_date'    => 'sometimes|required|date',
            'payment_method'   => 'sometimes|required|in:cash,bank_transfer,cheque,mobile_money',
            'reference_number' => 'nullable|string|max:100',
            'notes'            => 'nullable|string',
        ]);

        $purchase->update($data);

        return response()->json([
            'message' => 'Purchase updated successfully',
            'data'    => $purchase->load('recorder:id,name'),
        ]);
    }

    public function destroy($id)
    {
        $purchase = Purchase::findOrFail($id);
        $purchase->delete();
        return response()->json(['message' => 'Purchase deleted successfully']);
    }
}
