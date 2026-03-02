<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class LedgerDefinition extends Model
{
    // use LogsActivity;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = ['id', 'name', 'category', 'description'];

    // public function getActivitylogOptions(): LogOptions
    // {
    //     return LogOptions::defaults()
    //         ->logAll()
    //         ->logOnlyDirty();
    // }

    public function fields()
    {
        return $this->hasMany(LedgerField::class, 'ledger_id');
    }

    public function entries()
    {
        return $this->hasMany(LedgerEntry::class, 'ledger_id');
    }
}
