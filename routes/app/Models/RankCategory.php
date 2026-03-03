<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class RankCategory extends Model
{
    use LogsActivity;

    protected $fillable = [
        'title',
        'promotion_interval_years',
        'order',
        'icon',
        'color',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function ranks()
    {
        return $this->hasMany(Rank::class);
    }
}
