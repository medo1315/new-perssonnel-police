<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
        'type',
        'title',
        'message',
        'category',
        'read',
        'user_id',
        'actor_id',
        'related_model_type',
        'related_model_id',
        'metadata'
    ];

    protected $casts = [
        'read' => 'boolean',
        'metadata' => 'array',
    ];

    public function actor()
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
