<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotificationSetting extends Model
{
    protected $fillable = [
        'key',
        'name',
        'is_enabled',
        'category',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
    ];
}
