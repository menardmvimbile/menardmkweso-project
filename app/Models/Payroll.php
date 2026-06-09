<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payroll extends Model
{
    protected $table = 'payroll';

    protected $fillable = [
        'employee_name', 'employee_role', 'pay_period',
        'basic_salary', 'allowances', 'deductions',
        'health_insurance_percentage', 'paye_percentage', 'social_security_percentage',
        'health_insurance', 'paye', 'social_security', 'other_deductions', 'net_salary',
        'status', 'notes', 'prepared_by', 'approved_at', 'paid_at',
    ];

    protected $casts = [
        'basic_salary'                => 'decimal:2',
        'allowances'                  => 'decimal:2',
        'deductions'                  => 'decimal:2',
        'health_insurance_percentage' => 'decimal:2',
        'paye_percentage'             => 'decimal:2',
        'social_security_percentage'  => 'decimal:2',
        'health_insurance'            => 'decimal:2',
        'paye'                        => 'decimal:2',
        'social_security'             => 'decimal:2',
        'other_deductions'            => 'decimal:2',
        'net_salary'                  => 'decimal:2',
        'approved_at'                 => 'datetime',
        'paid_at'                     => 'datetime',
    ];

    public function preparer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'prepared_by');
    }
}
