<?php

namespace App\Traits;

use App\Models\Reminder;
use Illuminate\Http\Request;
use Carbon\Carbon;

trait HasReminders
{
    /**
     * Create a reminder for a given model.
     *
     * @param Request $request
     * @param mixed $relatedModel The model this reminder is related to (LedgerEntry, etc.)
     * @param string|int|null $personId
     * @param string|null $title
     * @param string|null $description
     * @return Reminder|null
     */
    protected function createReminderFromRequest(Request $request, $relatedModel = null, $personId = null, $title = null, $description = null)
    {
        if ($request->boolean('enableReminder') && $request->filled('remindAt')) {
            try {
                return Reminder::create([
                    'user_id' => auth()->id(),
                    'person_id' => $personId ?? $request->input('personId'),
                    'title' => $title ?? 'تنبيه متابعة',
                    'description' => $description ?? 'تنبيه تم ضبطه آلياً للمتابعة',
                    'remind_at' => Carbon::parse($request->input('remindAt')),
                    'frequency' => $request->input('frequency', 'once'),
                    'related_model_type' => $relatedModel ? get_class($relatedModel) : null,
                    'related_model_id' => $relatedModel ? $relatedModel->id : null,
                    'is_active' => true,
                ]);
            } catch (\Exception $e) {
                \Log::error('Failed to create reminder: ' . $e->getMessage());
            }
        }

        return null;
    }
}
