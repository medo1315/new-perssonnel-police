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

    public function scopeForDepartment($query, $departmentId)
    {
        if (!$departmentId) return $query;

        return $query->where(function ($q) use ($departmentId) {
            // Notifications directly related to Personnel
            $q->where(function ($sq) use ($departmentId) {
                $sq->whereIn('related_model_type', ['Personnel', 'App\Models\Personnel'])
                    ->whereIn('related_model_id', function ($eq) use ($departmentId) {
                        $eq->select('id')->from('personnel')->where('department_id', $departmentId);
                    });
            })
            // Notifications with person_id in metadata
            ->orWhere(function ($sq) use ($departmentId) {
                $sq->whereNotNull('metadata->person_id')
                    ->whereIn(\DB::raw("CAST(JSON_UNQUOTE(JSON_EXTRACT(metadata, '$.person_id')) AS UNSIGNED)"), function ($eq) use ($departmentId) {
                        $eq->select('id')->from('personnel')->where('department_id', $departmentId);
                    });
            })
            // Notifications related to Team
            ->orWhere(function ($sq) use ($departmentId) {
                $sq->whereIn('related_model_type', ['Team', 'App\Models\Team'])
                    ->whereIn('related_model_id', function ($eq) use ($departmentId) {
                        $eq->select('team_id')->from('team_personnel')
                            ->join('personnel', 'team_personnel.personnel_id', '=', 'personnel.id')
                            ->where('personnel.department_id', $departmentId);
                    });
            })
            // Reminders
            ->orWhere(function ($sq) use ($departmentId) {
                $sq->whereIn('related_model_type', ['Reminder', 'App\Models\Reminder'])
                    ->whereIn('related_model_id', function ($eq) use ($departmentId) {
                        $eq->select('id')->from('reminders')->whereIn('person_id', function ($pq) use ($departmentId) {
                            $pq->select('id')->from('personnel')->where('department_id', $departmentId);
                        });
                    });
            })
            // Notifications related to LedgerEntry
            ->orWhere(function ($sq) use ($departmentId) {
                $sq->whereIn('related_model_type', ['LedgerEntry', 'App\Models\LedgerEntry'])
                    ->whereIn('related_model_id', function ($eq) use ($departmentId) {
                        $eq->select('id')->from('ledger_entries')
                           ->whereIn('person_id', function($pq) use ($departmentId) {
                               $pq->select('id')->from('personnel')->where('department_id', $departmentId);
                           });
                    });
            })
            // Notifications with department_id in metadata (Crucial for deleted personnel)
            ->orWhere(function ($sq) use ($departmentId) {
                $sq->where('metadata->department_id', $departmentId);
            })
            // Allow global notifications
            ->orWhereNull('related_model_type');
        });
    }
}
