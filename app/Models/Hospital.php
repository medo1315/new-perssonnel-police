<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Hospital extends Model
{
    protected $fillable = [
        'personnel_id',
        'department_id',
        'start_date',
        'end_date',
        'diagnosis',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function personnel()
    {
        return $this->belongsTo(Personnel::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }
}
