<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Team extends Model
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty();
    }
    protected $fillable = ['name', 'type', 'location', 'course_number', 'description', 'status', 'start_date', 'end_date'];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
    ];

    public function personnel()
    {
        return $this->belongsToMany(Personnel::class, 'team_personnel', 'team_id', 'personnel_id')->withPivot(['result', 'start_date', 'end_date'])->withTimestamps();
    }

    public function reminder()
    {
        return $this->morphOne(Reminder::class, 'related_model');
    }

    protected static function booted()
    {
        static::deleting(function ($team) {
            $team->reminder()?->delete();

            // Detach personnel from the pivot table to clean up relationships
            $team->personnel()->detach();

            // Delete associated ledger entries that were created for this team
            \App\Models\LedgerEntry::where('team_id', $team->id)->get()->each(function ($entry) {
                $entry->delete();
            });
        });
    }
}
