<?php

namespace App\Http\Controllers;

use App\Models\Reminder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class ReminderController extends Controller
{
    public function index(Request $request)
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Reminder::where('user_id', auth()->id())
            ->with('person.rank')
            ->orderBy('remind_at', 'desc');

        if ($defaultDeptId) {
            $query->whereHas('person', function($q) use ($defaultDeptId) {
                $q->where('department_id', $defaultDeptId);
            });
        }

        $reminders = $query->get();

        return Inertia::render('dashboard/reminders/RemindersPage', [
            'reminders' => $reminders->map(function ($reminder) {
                $meta = [];
                
                // Add redirect logic
                if ($reminder->related_model_type === 'App\Models\LedgerEntry') {
                    $entry = \App\Models\LedgerEntry::find($reminder->related_model_id);
                    if ($entry) {
                        $meta['ledger_id'] = $entry->ledger_id;
                    }
                } elseif ($reminder->related_model_type === 'App\Models\Team') {
                    $meta['route_name'] = 'teams.index';
                    $meta['search_term'] = $reminder->title;
                }

                return [
                    'id' => $reminder->id,
                    'title' => $reminder->title,
                    'description' => $reminder->description,
                    'remind_at' => $reminder->remind_at->format('Y-m-d H:i'),
                    'frequency' => $reminder->frequency,
                    'is_active' => $reminder->is_active,
                    'person' => $reminder->person ? [
                        'id' => $reminder->person->id,
                        'name' => $reminder->person->name,
                        'rank' => $reminder->person->rank ? $reminder->person->rank->title : '',
                    ] : null,
                    'related_model_type' => $reminder->related_model_type,
                    'related_model_id' => $reminder->related_model_id,
                    'meta' => $meta
                ];
            })
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'remind_at' => 'required|date|after:now',
            'frequency' => 'required|in:once,daily,weekly,monthly,yearly',
            'person_id' => 'nullable|exists:personnel,id',
        ]);

        Reminder::create([
            'user_id' => auth()->id(),
            'person_id' => $request->person_id,
            'title' => $request->title,
            'description' => $request->description,
            'remind_at' => Carbon::parse($request->remind_at),
            'frequency' => $request->frequency,
            'is_active' => true,
        ]);

        return back()->with('success', 'تم إضافة التنبيه بنجاح');
    }

    public function update(Request $request, $id)
    {
        $reminder = Reminder::where('user_id', auth()->id())->findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'remind_at' => 'required|date',
            'frequency' => 'required|in:once,daily,weekly,monthly,yearly',
            'is_active' => 'required|boolean',
        ]);

        $reminder->update([
            'title' => $request->title,
            'description' => $request->description,
            'remind_at' => Carbon::parse($request->remind_at),
            'frequency' => $request->frequency,
            'is_active' => $request->is_active,
        ]);

        return back()->with('success', 'تم تحديث التنبيه بنجاح');
    }

    public function destroy($id)
    {
        $reminder = Reminder::where('user_id', auth()->id())->findOrFail($id);
        $reminder->delete();

        return back()->with('success', 'تم حذف التنبيه بنجاح');
    }

    public function toggle($id)
    {
        $reminder = Reminder::where('user_id', auth()->id())->findOrFail($id);
        $reminder->update(['is_active' => !$reminder->is_active]);

        return back();
    }
}
