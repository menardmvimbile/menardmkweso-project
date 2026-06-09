<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->decimal('social_security_percentage', 5, 2)->default(0)->after('paye_percentage');
            $table->decimal('social_security', 12, 2)->default(0)->after('paye');
        });
    }

    public function down(): void
    {
        Schema::table('payroll', function (Blueprint $table) {
            $table->dropColumn(['social_security_percentage', 'social_security']);
        });
    }
};
