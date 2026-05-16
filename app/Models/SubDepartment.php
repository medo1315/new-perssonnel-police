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
    protected $appends = ['personnel_count', 'full_name'];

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

    public function parent(): BelongsTo
    {
        return $this->belongsTo(SubDepartment::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(SubDepartment::class, 'parent_id');
    }

    public function personnels()
    {
        return $this->hasMany(Personnel::class);
    }
    public function getPersonnelCountAttribute(): int
    {
        return $this->personnels()->doesntHaveExternalTransfers()->count();
    }

    public function getFullNameAttribute(): string
    {
        if ($this->parent_id) {
            $parent = $this->parent;
            if ($parent) {
                return $parent->name . ' - ' . $this->name;
            }
        }
        return $this->name;
    }

    /**
     * Get all descendant IDs including this one
     */
    public function getAllDescendantIds(): array
    {
        $ids = [$this->id];
        foreach ($this->children()->get() as $child) {
            $ids = array_merge($ids, $child->getAllDescendantIds());
        }
        return array_unique($ids);
    }

    /**
     * Helper to get recursive IDs from a parent ID
     */
    public static function getRecursiveIds(int $parentId): array
    {
        $subDept = self::find($parentId);
        return $subDept ? $subDept->getAllDescendantIds() : [$parentId];
    }
}
