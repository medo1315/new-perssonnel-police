<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Models\Activity;

class LedgerEntry extends Model
{
    use LogsActivity;

    protected $fillable = [
        'ledger_id', 'person_id', 'serial_number', 'team_id', 'notes', 'is_archived'
    ];

    protected static function booted()
    {
        static::deleting(function ($entry) {
            $entry->loadMissing('values.field');

            foreach ($entry->values as $value) {
                if (($value->field?->type ?? null) !== 'attachment' || !is_array($value->value_json)) {
                    continue;
                }

                $storagePath = $value->value_json['path'] ?? null;
                if ($storagePath && Storage::disk('local')->exists($storagePath)) {
                    Storage::disk('local')->delete($storagePath);
                }
            }

            // Explicitly delete values to ensure cleanup even without DB cascade
            // usage of query builder delete() to avoid N+1 queries, but standard LogsActivity on values won't trigger (which is desired to avoid clutter)
            $entry->values()->delete();

            // Cleanup associated reminders
            $entry->reminder()?->delete();

            // If this entry is linked to a team, remove the person from that team participation
            if ($entry->team_id && $entry->person_id) {
                $team = \App\Models\Team::find($entry->team_id);
                if ($team) {
                    $team->personnel()->detach($entry->person_id);
                }
            }
        });
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('ledger')
            ->logAll()
            ->logOnlyDirty();
    }

    public function shouldLogEvent(string $eventName): bool
    {
        return $eventName !== 'created'; // We will manually log 'created' in the controller with full values
    }

    /**
     * Get a readable array of ledger values [Label => Value]
     */
    public function getFormattedValues(): array
    {
        return $this->values->mapWithKeys(function ($val) {
            // Determine the actual value
            $v = $val->value_string; 
            if ($v === null) $v = $val->value_number;
            if ($v === null && $val->value_date) $v = $val->value_date->format('Y-m-d');
            if ($v === null && $val->value_boolean !== null) $v = $val->value_boolean ? 'نعم' : 'لا';
            if ($v === null && $val->value_json) {
                if (($val->field?->type ?? null) === 'attachment' && is_array($val->value_json)) {
                    $v = $val->value_json['original_name'] ?? $val->value_json['path'] ?? 'مرفق';
                } else {
                    $v = json_encode($val->value_json, JSON_UNESCAPED_UNICODE);
                }
            }
                    
            // Use field label if available, else key
            $key = $val->field ? ($val->field->label ?? $val->field->key) : ('Field #' . $val->field_id);
            
            return [$key => $v];
        })->toArray();
    }

    public function tapActivity(Activity $activity, string $eventName)
    {
        $properties = $activity->properties->toArray();

        if ($eventName === 'deleted') {
            $ledgerValues = $this->getFormattedValues();
            
            // Merge into 'old' attributes so it shows in the log view
            if (isset($properties['old'])) {
                $properties['old'] = array_merge($properties['old'], $ledgerValues);
            } else {
                 $properties['attributes'] = array_merge($properties['attributes'] ?? [], $ledgerValues);
            }
        }

        // Always attach context fields at root for fast and reliable context resolution in log views
        $properties['ledger_id'] = $this->ledger_id;
        $properties['person_id'] = $this->person_id;
        
        $activity->properties = collect($properties);
    }

    public function ledger()
    {
        return $this->belongsTo(LedgerDefinition::class, 'ledger_id');
    }

    public function values()
    {
        return $this->hasMany(LedgerEntryValue::class, 'entry_id');
    }

    public function person()
    {
        return $this->belongsTo(Personnel::class, 'person_id');
    }

    public function reminder()
    {
        return $this->morphOne(Reminder::class, 'related_model');
    }
}
