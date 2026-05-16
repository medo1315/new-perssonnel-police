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
        $enableReminder = $request->boolean('enableReminder');
        $userId = auth()->id();

        if ($enableReminder && $request->filled('remindAt')) {
            try {
                $data = [
                    'user_id' => $userId,
                    'person_id' => $personId ?? $request->input('personId'),
                    'title' => $title ?? 'تنبيه متابعة',
                    'description' => $description ?? 'تنبيه تم ضبطه آلياً للمتابعة',
                    'remind_at' => Carbon::parse($request->input('remindAt')),
                    'frequency' => $request->input('frequency', 'once'),
                    'is_active' => true,
                ];

                if ($relatedModel) {
                    $reminder = Reminder::where('related_model_type', get_class($relatedModel))
                        ->where('related_model_id', $relatedModel->id)
                        ->where('user_id', $userId)
                        ->first();

                    if ($reminder) {
                        $reminder->update($data);
                        return $reminder;
                    }

                    $data['related_model_type'] = get_class($relatedModel);
                    $data['related_model_id'] = $relatedModel->id;
                }

                return Reminder::create($data);
            } catch (\Exception $e) {
                \Log::error('Failed to create/update reminder: ' . $e->getMessage());
            }
        } elseif (!$enableReminder && $relatedModel) {
            // If reminder was unchecked, delete existing one for this model/user
            Reminder::where('related_model_type', get_class($relatedModel))
                ->where('related_model_id', $relatedModel->id)
                ->where('user_id', $userId)
                ->delete();
        }

        return null;
    }
}
