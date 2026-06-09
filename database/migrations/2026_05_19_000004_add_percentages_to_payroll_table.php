<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->decimal('health_insurance_percentage', 5, 2)->default(0)->after('allowances');
            $table->decimal('paye_percentage', 5, 2)->default(0)->after('health_insurance_percentage');
        });
    }

    public function down(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->dropColumn(['health_insurance_percentage', 'paye_percentage']);
        });
    }
};
