<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class PersonnelRecord extends Model
{
    use LogsActivity;

    protected $fillable = [
        'personnel_id',
        'record_type',
        'description',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function personnel()
    {
        return $this->belongsTo(Personnel::class);
    }

    public function attachments()
    {
        return $this->hasMany(PersonnelRecordAttachment::class);
    }
}
