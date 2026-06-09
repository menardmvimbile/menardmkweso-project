<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->decimal('health_insurance', 12, 2)->default(0)->after('deductions');
            $table->decimal('paye', 12, 2)->default(0)->after('health_insurance');
            $table->decimal('other_deductions', 12, 2)->default(0)->after('paye');
        });
    }

    public function down(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->dropColumn(['health_insurance', 'paye', 'other_deductions']);
        });
    }
};
