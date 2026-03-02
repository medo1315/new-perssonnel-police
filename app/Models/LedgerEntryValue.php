<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class LedgerEntryValue extends Model
{
    // use LogsActivity;

    protected $fillable = [
        'entry_id', 'field_id',
        'value_string', 'value_number', 'value_date', 'value_boolean', 'value_json',
    ];

    protected $casts = [
        'value_json' => 'array',
        'value_date' => 'date',
        'value_boolean' => 'boolean',
    ];

    /*
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }
    */

    public function entry()
    {
        return $this->belongsTo(LedgerEntry::class, 'entry_id');
    }

    public function field()
    {
        return $this->belongsTo(LedgerField::class, 'field_id');
    }
}

