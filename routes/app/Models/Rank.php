<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Rank extends Model
{
    use LogsActivity;

    protected $fillable = [
        'title',
        'color',
        'rank_category_id',
        'icon',
        'promotion_interval_years',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }

    public function rankCategory()
    {
        return $this->belongsTo(RankCategory::class);
    }

    public function personnels()
    {
        return $this->hasMany(Personnel::class);    
    }
}
