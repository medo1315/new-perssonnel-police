<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\NotificationSetting;
use App\Models\Personnel;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Reminder;
use App\Models\Team;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class NotificationService
{
    public function checkLicenseExpiry()
    {
        $setting = NotificationSetting::where('key', 'license_expiry')->first();
        if ($setting && !$setting->is_enabled)
            return;

        $ledgerId = 'drivers-ledger';
        $expiryField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'durationTo')
            ->first();

        if (!$expiryField)
            return;

        $today = Carbon::today();
        $thirtyDaysFromNow = $today->copy()->addDays(30)->format('Y-m-d');

        // Find all entries that are expired OR expire in the next 30 days
        $entries = LedgerEntry::where('ledger_id', $ledgerId)
            ->whereHas('values', function ($q) use ($expiryField, $thirtyDaysFromNow) {
                $q->where('field_id', $expiryField->id)
                    ->where('value_date', '<=', $thirtyDaysFromNow);
            })
            ->with(['person', 'values' => function($q) use ($expiryField) {
                $q->where('field_id', $expiryField->id);
            }])
            ->get();

        foreach ($entries as $entry) {
            if (!$entry->person)
                continue;

            $value = $entry->values->first();
            if (!$value || !$value->value_date) continue;
            
            $expiryDate = Carbon::parse($value->value_date);
            $days = $today->diffInDays($expiryDate, false);

            if ($days < 0) {
                $message = "انتهت رخصة قيادة الفرد: {$entry->person->name} منذ " . abs($days) . " يوم";
            } elseif ($days == 0) {
                $message = "انتهت رخصة قيادة الفرد: {$entry->person->name} اليوم";
            } else {
                $message = "باقي {$days} يوم على انتهاء رخصة قيادة الفرد: {$entry->person->name}";
            }

            // Check if notification already exists FOR TODAY to avoid spamming multiple times in the same day
            $existsToday = Notification::where('category', 'alert')
                ->where('related_model_id', $entry->person->id)
                ->where('title', 'تنبيه رخص قيادة')
                ->whereDate('created_at', $today)
                ->exists();

            if (!$existsToday) {
                Notification::create([
                    'type' => $days <= 3 ? 'error' : 'warning',
                    'title' => 'تنبيه رخص قيادة',
                    'message' => $message,
                    'category' => 'alert',
                    'related_model_type' => 'Personnel',
                    'related_model_id' => $entry->person->id,
                    'metadata' => [
                        'target_date' => $expiryDate->format('Y-m-d'),
                        'days_remaining' => $days,
                        'ledger_id' => $ledgerId,
                        'entry_id' => $entry->id,
                        'person_name' => $entry->person->name,
                        'department_id' => $entry->person->department_id
                    ]
                ]);
            }
        }
    }

    public function checkEvaluationsDue()
    {
        $setting = NotificationSetting::where('key', 'evaluations_due')->first();
        if ($setting && !$setting->is_enabled) return;

        $today = Carbon::today();
        $currentYear = $today->year;

        // Same logic as HomeController::evaluationData
        $eligiblePersonnel = Personnel::whereRaw('TIMESTAMPDIFF(YEAR, hire_date, ?) >= 20', [$today])
            ->doesntHaveExternalTransfers()
            ->whereNotExists(function ($query) use ($currentYear) {
                $query->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->join('ledger_entry_values', 'ledger_entries.id', '=', 'ledger_entry_values.entry_id')
                    ->join('ledger_fields', 'ledger_entry_values.field_id', '=', 'ledger_fields.id')
                    ->where('ledger_entries.ledger_id', 'secret-reports-ledger')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_fields.key', 'year')
                    ->where('ledger_entry_values.value_string', (string)$currentYear);
            })
            ->get();

        foreach ($eligiblePersonnel as $person) {
            $existsToday = Notification::where('category', 'alert')
                ->where('related_model_id', $person->id)
                ->where('title', 'مستحق للتقييم السنوي')
                ->whereDate('created_at', $today)
                ->exists();

            if (!$existsToday) {
                Notification::create([
                    'type' => 'info',
                    'title' => 'مستحق للتقييم السنوي',
                    'message' => "الفرد: {$person->name} مستحق للتقييم لعام {$currentYear} (أتم ٢٠ سنة خدمة)",
                    'category' => 'alert',
                    'related_model_type' => 'Personnel',
                    'related_model_id' => $person->id,
                    'metadata' => [
                        'ledger_id' => 'secret-reports-ledger',
                        'person_name' => $person->name,
                        'department_id' => $person->department_id,
                        'evaluation_year' => $currentYear,
                        'route_name' => 'dashboard.evaluation',
                        'search_term' => $person->name
                    ]
                ]);
            }
        }
    }

    public function checkMissionsExpiry()
    {
        $setting = NotificationSetting::where('key', 'missions_expiry')->first();
        if ($setting && !$setting->is_enabled)
            return;

        $missionLedgers = [
            'foreign-ministry-secondment-ledger' => 'secondmentEndDate',
            'external-delegation-ledger' => 'delegationTo',
            'internal-delegation-ledger' => 'delegationTo',
        ];

        $today = Carbon::today();
        $thirtyDaysFromNow = $today->copy()->addDays(30)->format('Y-m-d');

        foreach ($missionLedgers as $ledgerId => $expiryKey) {
            $expiryField = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $expiryKey)
                ->first();

            if (!$expiryField)
                continue;

            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereHas('values', function ($q) use ($expiryField, $thirtyDaysFromNow) {
                    $q->where('field_id', $expiryField->id)
                        ->where('value_date', '<=', $thirtyDaysFromNow);
                })
                ->with(['person', 'values' => function($q) use ($expiryField) {
                    $q->where('field_id', $expiryField->id);
                }])
                ->get();

            foreach ($entries as $entry) {
                if (!$entry->person)
                    continue;

                $value = $entry->values->first();
                if (!$value || !$value->value_date) continue;

                $expiryDate = Carbon::parse($value->value_date);
                $days = $today->diffInDays($expiryDate, false);

                if ($days < 0) {
                    $message = "انتهت مأمورية الفرد: {$entry->person->name} منذ " . abs($days) . " يوم";
                } elseif ($days == 0) {
                    $message = "انتهت مأمورية الفرد: {$entry->person->name} اليوم";
                } else {
                    $message = "باقي {$days} يوم على انتهاء مأمورية الفرد: {$entry->person->name}";
                }

                // Check if notification already exists TODAY
                $existsToday = Notification::where('category', 'alert')
                    ->where('related_model_id', $entry->person->id)
                    ->where('metadata->ledger_id', $ledgerId)
                    ->where('title', 'تنبيه انتهاء مأمورية')
                    ->whereDate('created_at', $today)
                    ->exists();

                if (!$existsToday) {
                    Notification::create([
                        'type' => $days <= 1 ? 'error' : 'warning',
                        'title' => 'تنبيه انتهاء مأمورية',
                        'message' => $message,
                        'category' => 'alert',
                        'related_model_type' => 'Personnel',
                        'related_model_id' => $entry->person->id,
                        'metadata' => [
                            'target_date' => $expiryDate->format('Y-m-d'),
                            'days_remaining' => $days,
                            'ledger_id' => $ledgerId,
                            'entry_id' => $entry->id,
                            'department_id' => $entry->person->department_id
                        ]
                    ]);
                }
            }
        }
    }
    public function checkPersonnelLicenseExpiry()
    {
        $setting = NotificationSetting::where('key', 'license_expiry')->first();
        if ($setting && !$setting->is_enabled)
            return;

        $fiveDaysFromNow = Carbon::today()->addDays(5)->format('Y-m-d');

        // Find personnel whose license expires in 5 days or less, OR already expired
        $personnel = Personnel::where('license_expiry_date', '<=', $fiveDaysFromNow)
            ->get();

        foreach ($personnel as $person) {
            /** @var \App\Models\Personnel $person */
            $this->checkSinglePersonnelLicenseExpiry($person);
        }
    }

    public function checkSinglePersonnelLicenseExpiry(Personnel $person)
    {
        if (!$person->license_expiry_date)
            return;

        $today = Carbon::today();
        $expiryDate = Carbon::parse($person->license_expiry_date);
        $fiveDaysFromNow = Carbon::today()->addDays(5);

        // Skip if expiry is more than 5 days away
        if ($expiryDate->gt($fiveDaysFromNow)) {
            return;
        }

        $daysDiff = $today->diffInDays($expiryDate, false);
        $expiryDateStr = $expiryDate->format('Y-m-d');

        $isExpired = $daysDiff < 0;

        if ($isExpired) {
            $message = "انتهت رخصة قيادة الفرد: {$person->name} منذ " . abs($daysDiff) . "  ";
        } else if ($daysDiff == 0) {
            $message = "رخصة قيادة الفرد: {$person->name} تنتهي اليوم";
        } else {
            $message = "باقي {$daysDiff} أيام على انتهاء رخصة قيادة الفرد: {$person->name}";
        }

        // Check if we already created a notification TODAY for this person regarding license
        $exists = Notification::where('category', 'alert')
            ->where('related_model_id', $person->id)
            ->where('title', 'تنبيه رخصة قيادة')
            ->whereDate('created_at', $today)
            ->exists();

        if (!$exists) {
            Notification::create([
                'type' => $isExpired ? 'error' : 'warning',
                'title' => 'تنبيه رخصة قيادة',
                'message' => $message,
                'category' => 'alert',
                'related_model_type' => 'Personnel',
                'related_model_id' => $person->id,
                'metadata' => [
                    'expiry_date' => $expiryDateStr,
                    'target_date' => $expiryDateStr,
                    'days_remaining' => $daysDiff,
                    'is_expired' => $isExpired,
                    'source' => 'personnel_field',
                    'department_id' => $person->department_id,
                    'route_name' => 'dashboard.drivers',
                    'search_term' => $person->name
                ]
            ]);
        }
    }

    public function checkVacationsExpiry()
    {
        $setting = NotificationSetting::where('key', 'vacations_expiry')->first();
        if ($setting && !$setting->is_enabled)
            return;

        $vacationLedgers = [
            'annual-vacation-ledger' => 'vacationTo',
            'casual-vacation-ledger' => 'vacationTo',
            'sick-vacation-ledger' => 'vacationTo',
            'exceptional-vacation-ledger' => 'vacationTo',
        ];

        $today = Carbon::today();
        $sevenDaysFromNow = $today->copy()->addDays(7)->format('Y-m-d');

        foreach ($vacationLedgers as $ledgerId => $expiryKey) {
            $expiryField = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $expiryKey)
                ->first();

            if (!$expiryField)
                continue;

            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereHas('values', function ($q) use ($expiryField, $sevenDaysFromNow) {
                    $q->where('field_id', $expiryField->id)
                        ->where('value_date', '<=', $sevenDaysFromNow);
                })
                ->with(['person', 'values' => function($q) use ($expiryField) {
                    $q->where('field_id', $expiryField->id);
                }])
                ->get();

            foreach ($entries as $entry) {
                if (!$entry->person)
                    continue;

                $value = $entry->values->first();
                if (!$value || !$value->value_date) continue;

                $expiryDate = Carbon::parse($value->value_date);
                $days = $today->diffInDays($expiryDate, false);

                if ($days < 0) {
                    $message = "تنتهي إجازة الفرد: {$entry->person->name} منذ " . abs($days) . " يوم";
                } elseif ($days == 0) {
                    $message = "تنتهي إجازة الفرد: {$entry->person->name} اليوم";
                } else {
                    $message = "باقي {$days} يوم على انتهاء إجازة الفرد: {$entry->person->name}";
                }

                $existsToday = Notification::where('category', 'alert')
                    ->where('related_model_id', $entry->person->id)
                    ->where('metadata->ledger_id', $ledgerId)
                    ->where('title', 'تنبيه انتهاء إجازة')
                    ->whereDate('created_at', $today)
                    ->exists();

                if (!$existsToday) {
                    Notification::create([
                        'type' => 'info',
                        'title' => 'تنبيه انتهاء إجازة',
                        'message' => $message,
                        'category' => 'alert',
                        'related_model_type' => 'Personnel',
                        'related_model_id' => $entry->person->id,
                        'metadata' => [
                            'target_date' => $expiryDate->format('Y-m-d'),
                            'days_remaining' => $days,
                            'ledger_id' => $ledgerId,
                            'entry_id' => $entry->id,
                            'department_id' => $entry->person->department_id
                        ]
                    ]);
                }
            }
        }
    }

    public function notifySecretMonitoringAdded($secretMonitoring)
    {
        $setting = NotificationSetting::where('key', 'secret_monitoring_added')->first();
        if ($setting && !$setting->is_enabled)
            return;

        if (!$secretMonitoring->person)
            return;

        Notification::create([
            'type' => 'warning',
            'title' => 'ملاحظة سرية جديدة',
            'message' => "تم إضافة ملاحظة سرية للفرد: {$secretMonitoring->person->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'SecretMonitoring',
            'related_model_id' => $secretMonitoring->id,
            'metadata' => [
                'person_id' => $secretMonitoring->person_id,
                'person_name' => $secretMonitoring->person->name,
                'department_id' => $secretMonitoring->person->department_id
            ]
        ]);
    }

    public function notifyTeamCreated($team)
    {
        $setting = NotificationSetting::where('key', 'team_created')->first();
        if ($setting && !$setting->is_enabled)
            return;

        Notification::create([
            'type' => 'success',
            'title' => 'فريق جديد',
            'message' => "تم إنشاء فريق جديد: {$team->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Team',
            'related_model_id' => $team->id,
            'metadata' => [
                'team_name' => $team->name,
                'team_type' => $team->type,
                'route_name' => 'teams.index',
                'route_param' => ['tab' => 'teams'],
                'search_term' => $team->name
            ]
        ]);
    }

    public function notifyTeamCompleted($team)
    {
        $setting = NotificationSetting::where('key', 'team_completed')->first();
        if ($setting && !$setting->is_enabled)
            return;

        Notification::create([
            'type' => 'info',
            'title' => 'انتهاء مهمة فريق',
            'message' => "تم إنهاء مهمة الفريق: {$team->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Team',
            'related_model_id' => $team->id,
            'metadata' => [
                'team_name' => $team->name,
                'completed_at' => now()->format('Y-m-d H:i:s'),
                'route_name' => 'teams.index',
                'route_param' => ['tab' => 'archive'],
                'search_term' => $team->name
            ]
        ]);
    }

    public function notifyVacationAdded($person, $typeLabel)
    {
        $setting = NotificationSetting::where('key', 'vacation_added')->first();
        if ($setting && !$setting->is_enabled)
            return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة إجازة',
            'message' => "تم إضافة إجازة ({$typeLabel}) للفرد: {$person->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'vacation_type' => $typeLabel,
                'department_id' => $person->department_id
            ]
        ]);
    }

    public function notifyMissionAdded($person, $ledgerName)
    {
        $setting = NotificationSetting::where('key', 'mission_added')->first();
        if ($setting && !$setting->is_enabled)
            return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة مأمورية',
            'message' => "تم إضافة مأمورية جديدة ({$ledgerName}) للفرد: {$person->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'mission_type' => $ledgerName,
                'department_id' => $person->department_id
            ]
        ]);
    }

    public function notifySecondmentAdded($person, $ledgerName)
    {
        $setting = NotificationSetting::where('key', 'secondment_added')->first();
        if ($setting && !$setting->is_enabled)
            return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة ندب/إعارة',
            'message' => "تم إضافة ندب/إعارة ({$ledgerName}) للفرد: {$person->name}",
            'category' => 'update',
            'actor_id' => auth()->id(),
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'secondment_type' => $ledgerName,
                'department_id' => $person->department_id
            ]
        ]);
    }

    public function checkWeaponsBanMedicalLiftDate()
    {
        $setting = NotificationSetting::where('key', 'medical_ban_lift_date')->first();
        if ($setting && !$setting->is_enabled)
            return;

        $ledgerId = 'weapons-ban-medical-ledger';
        $liftDateField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'liftDate')
            ->first();

        if (!$liftDateField)
            return;

        $today = Carbon::today();
        $checkDays = [7, 6, 5, 4, 3, 2, 1, 0];

        foreach ($checkDays as $days) {
            $targetDate = $today->copy()->addDays($days)->format('Y-m-d');

            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereHas('values', function ($q) use ($liftDateField, $targetDate) {
                    $q->where('field_id', $liftDateField->id)
                        ->where('value_date', $targetDate);
                })
                ->with('person')
                ->get();

            foreach ($entries as $entry) {
                if (!$entry->person)
                    continue;

                $message = $days == 0
                    ? "اليوم هو موعد رفع منع حمل السلاح للفرد: {$entry->person->name}"
                    : "باقي {$days} أيام على رفع منع حمل السلاح للفرد: {$entry->person->name}";

                $exists = Notification::where('category', 'alert')
                    ->where('related_model_id', $entry->person->id)
                    ->where('metadata->target_date', $targetDate)
                    ->where('metadata->ledger_id', $ledgerId)
                    ->where('title', 'تنبيه رفع منع السلاح')
                    ->exists();

                if (!$exists) {
                    Notification::create([
                        'type' => 'warning',
                        'title' => 'تنبيه رفع منع السلاح',
                        'message' => $message,
                        'category' => 'alert',
                        'related_model_type' => 'Personnel',
                        'related_model_id' => $entry->person->id,
                        'metadata' => [
                            'target_date' => $targetDate,
                            'days_remaining' => $days,
                            'ledger_id' => $ledgerId,
                            'entry_id' => $entry->id,
                            'department_id' => $entry->person->department_id
                        ]
                    ]);
                }
            }
        }
    }

    public function checkReminders()
    {
        $now = now();
        $reminders = Reminder::where('is_active', true)
            ->where('remind_at', '<=', $now)
            ->with(['person', 'user'])
            ->get();

        foreach ($reminders as $reminder) {
            /** @var \App\Models\Reminder $reminder */
            $metadata = [
                'remind_at' => $reminder->remind_at->toDateTimeString(),
                'frequency' => $reminder->frequency,
                'person_name' => $reminder->person ? $reminder->person->name : null,
            ];

            // If reminder is linked to a LedgerEntry, add redirect information
            if ($reminder->related_model_type === LedgerEntry::class || $reminder->related_model_type === 'LedgerEntry') {
                $entry = LedgerEntry::find($reminder->related_model_id);
                if ($entry) {
                    $metadata['ledger_id'] = $entry->ledger_id;
                    $metadata['entry_id'] = $entry->id;
                }
            } elseif ($reminder->related_model_type === Team::class || $reminder->related_model_type === 'Team') {
                $metadata['route_name'] = 'teams.index';
                $metadata['search_term'] = $reminder->title; // Used to filter the teams table
            }

            // Create notification
            Notification::create([
                'user_id' => $reminder->user_id,
                'type' => 'info',
                'title' => 'تذكير: ' . $reminder->title,
                'message' => $reminder->description,
                'category' => 'alert',
                'related_model_type' => 'Reminder',
                'related_model_id' => $reminder->id,
                'metadata' => $metadata
            ]);

            // Update reminder based on frequency
            $reminder->last_notified_at = $now;

            if ($reminder->frequency === 'once') {
                $reminder->is_active = false;
            } else {
                // Calculate next remind_at
                $next = $reminder->remind_at;
                while ($next->isPast() || $next->equalTo($reminder->remind_at)) {
                    $next = match ($reminder->frequency) {
                        'daily' => $next->addDay(),
                        'weekly' => $next->addWeek(),
                        'monthly' => $next->addMonth(),
                        'yearly' => $next->addYear(),
                        default => $next->addDay(),
                    };
                }
                $reminder->remind_at = $next;
            }

            $reminder->save();
        }
    }
}
