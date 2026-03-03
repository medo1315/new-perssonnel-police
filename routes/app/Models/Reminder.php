<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reminder extends Model
{
    protected $fillable = [
        'user_id',
        'person_id',
        'title',
        'description',
        'remind_at',
        'frequency',
        'is_active',
        'last_notified_at',
        'related_model_type',
        'related_model_id',
    ];

    protected $casts = [
        'remind_at' => 'datetime',
        'last_notified_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function person()
    {
        return $this->belongsTo(Personnel::class, 'person_id');
    }

    public function relatedModel()
    {
        return $this->morphTo();
    }
}
