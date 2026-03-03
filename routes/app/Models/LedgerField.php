<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class LedgerField extends Model
{
    // use LogsActivity;

    protected $fillable = [
        'ledger_id', 'key', 'label', 'type', 'sort_order', 'required', 'options', 'meta'
    ];

    protected $casts = [
        'options' => 'array',
        'meta' => 'array',
        'required' => 'boolean',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function ledger()
    {
        return $this->belongsTo(LedgerDefinition::class, 'ledger_id');
    }
}
