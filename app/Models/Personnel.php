<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Personnel extends Model
{
    use LogsActivity;
    protected $table = 'personnel';

    protected $fillable = [
        // Basic Info
        'name',
        'rank_id',
        'police_number',
        'birth_date',
        'hire_date',
        'image',
        
        // Job Info
        'assigned_work',
        'department_id',
        'sub_department_id',
        'officer_candidate_nominee',
        'batch_number',
        'seniority_order',
        'seniority_graduation_year',
        'seniority_additional_field',
        'insurance_number',
        'confirmation_decision_date',
        'first_extension',
        'second_extension',
        'confirmation_date_after_extension',
        'military_trustees',
        'trustees_appointment',
        'trustees_batch_number',
        'trustees_seniority_order',
        'trustees_seniority_graduation_year',
        'trustees_seniority_additional_field',
        'trustees_confirmation_date',
        'trustees_first_extension',
        'trustees_second_extension',
        'trustees_confirmation_after_extension',
        'job_notes',
        
        // Personal Info
        'national_id',
        'mother_name',
        'birth_place',
        'governorate_id',
        'last_promotion_date',
        'last_decision_number',
        'gender',
        'religion',
        'marital_status',
        'children_count',
        'phone1',
        'phone2',
        'blood_type',
        'detailed_address',
        'id_card_image',
        'license_image',
        'license_start_date',
        'license_expiry_date',
        'is_driver',
        'excel_m',
    ];

    protected $casts = [
        'birth_date' => 'date:Y-m-d',
        'hire_date' => 'date:Y-m-d',
        'confirmation_decision_date' => 'date:Y-m-d',
        'confirmation_date_after_extension' => 'date:Y-m-d',
        'trustees_appointment' => 'date:Y-m-d',
        'trustees_confirmation_date' => 'date:Y-m-d',
        'trustees_confirmation_after_extension' => 'date:Y-m-d',
        'officer_candidate_nominee' => 'boolean',
        'first_extension' => 'boolean',
        'second_extension' => 'boolean',
        'military_trustees' => 'boolean',
        'trustees_first_extension' => 'boolean',
        'trustees_second_extension' => 'boolean',
        'children_count' => 'integer',
        'seniority_graduation_year' => 'integer',
        'trustees_seniority_graduation_year' => 'integer',
        'license_start_date' => 'date:Y-m-d',
        'license_expiry_date' => 'date:Y-m-d',
        'is_driver' => 'boolean',
        'last_promotion_date' => 'date:Y-m-d',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function rank(): BelongsTo
    {
        return $this->belongsTo(Rank::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function subDepartment(): BelongsTo
    {
        return $this->belongsTo(SubDepartment::class);
    }

    public function governorate(): BelongsTo
    {
        return $this->belongsTo(Governate::class);
    }

    public function teams()
    {
        return $this->belongsToMany(Team::class, 'team_personnel', 'personnel_id', 'team_id')->withPivot('result')->withTimestamps();
    }

    public function ledgerEntries()
    {
        return $this->hasMany(LedgerEntry::class, 'person_id');
    }

    public function scopeDoesntHaveExternalTransfers($query)
    {
        return $query->whereDoesntHave('ledgerEntries', function($q) {
            $q->where('ledger_id', 'external-departments-transfers-ledger')
              ->where('is_archived', false);
        });
    }
}
