<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\SubDepartment;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Department extends Model
{
    use LogsActivity;

    protected $guarded = [];
    protected $appends = ['personnel_count'];
    protected $casts = [
        'signatures' => 'array',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function subDepartments(): HasMany
    {
        return $this->hasMany(SubDepartment::class);
    }
    public function personnels(): HasMany
    {
        return $this->hasMany(Personnel::class);
    }
    public function getPersonnelCountAttribute(): int
    {
        return $this->personnels()->doesntHaveExternalTransfers()->count();
    }
}
