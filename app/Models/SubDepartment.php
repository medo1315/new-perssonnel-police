<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class SubDepartment extends Model
{
    use LogsActivity;

    protected $guarded = [];
    protected $appends = ['personnel_count'];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }
    public function personnels()
    {
        return $this->hasMany(Personnel::class);
    }
    public function getPersonnelCountAttribute(): int
    {
        return $this->personnels()->count();
    }
}
