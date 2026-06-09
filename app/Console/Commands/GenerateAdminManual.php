<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Barryvdh\DomPDF\Facade\Pdf;

class GenerateAdminManual extends Command
{
    protected $signature = 'docs:admin-manual';
    protected $description = 'Generate the Admin Development Manual PDF';

    public function handle()
    {
        $this->info('Generating Admin Development Manual...');

        $pdf = Pdf::setOption('dpi', 96)
            ->loadView('documentation.admin_manual');

        $pdf->setPaper('a4', 'portrait');

        $outputPath = storage_path('app/Admin_Development_Manual.pdf');
        $pdf->save($outputPath);

        $this->info("Manual generated successfully: {$outputPath}");

        return Command::SUCCESS;
    }
}
