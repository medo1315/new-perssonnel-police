<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class PersonnelRecordAttachment extends Model
{
    use LogsActivity;

    protected $fillable = [
        'personnel_record_id',
        'file_name',
        'stored_name',
        'file_type',
        'file_size',
        'file_url',
        'compressed_size',
        'is_compressed',
        'storage_path',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function record()
    {
        return $this->belongsTo(PersonnelRecord::class, 'personnel_record_id');
    }
}
