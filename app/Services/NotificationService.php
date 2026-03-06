<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\NotificationSetting;
use App\Models\Personnel;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class NotificationService
{
    public function checkLicenseExpiry()
    {
        $setting = NotificationSetting::where('key', 'license_expiry')->first();
        if ($setting && !$setting->is_enabled) return;

        $ledgerId = 'drivers-ledger';
        $expiryField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'durationTo')
            ->first();

        if (!$expiryField) return;

        $today = Carbon::today();
        $checkDays = [30, 15, 7, 5, 3, 1, 0];

        foreach ($checkDays as $days) {
            $targetDate = $today->copy()->addDays($days)->format('Y-m-d');
            
            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereHas('values', function($q) use ($expiryField, $targetDate) {
                    $q->where('field_id', $expiryField->id)
                      ->where('value_date', $targetDate);
                })
                ->with('person')
                ->get();

            foreach ($entries as $entry) {
                if (!$entry->person) continue;

                $message = $days == 0 
                    ? "انتهت رخصة قيادة الفرد: {$entry->person->name} اليوم"
                    : "باقي {$days} يوم على انتهاء رخصة قيادة الفرد: {$entry->person->name}";

                // Check if notification already exists for this person and target date to avoid duplicates
                $exists = Notification::where('category', 'alert')
                    ->where('related_model_id', $entry->person->id)
                    ->where('metadata->target_date', $targetDate)
                    ->where('title', 'تنبيه رخصة قيادة')
                    ->exists();

                if (!$exists) {
                    Notification::create([
                        'type' => 'warning',
                        'title' => 'تنبيه رخصة قيادة',
                        'message' => $message,
                        'category' => 'alert',
                        'related_model_type' => 'Personnel',
                        'related_model_id' => $entry->person->id,
                        'metadata' => [
                            'target_date' => $targetDate, 
                            'days_remaining' => $days,
                            'ledger_id' => $ledgerId,
                            'entry_id' => $entry->id
                        ]
                    ]);
                }
            }
        }
    }

    public function checkEvaluationsDue()
    {
        $setting = NotificationSetting::where('key', 'evaluations_due')->first();
        if ($setting && !$setting->is_enabled) return;

        $twentyYearsAgo = now()->subYears(20);
        $oneYearAgo = now()->subYear();
        $evaluationLedgerId = 'evaluations-ledger';
        
        $decisionDateField = LedgerField::where('ledger_id', $evaluationLedgerId)
            ->where('key', 'decisionDate')
            ->first();
            
        if (!$decisionDateField) return;

        // Personnel with 20+ years service and no evaluation in last year
        $personnel = Personnel::where('hire_date', '<=', $twentyYearsAgo)
            ->whereNotNull('hire_date')
            ->get();

        foreach ($personnel as $person) {
            $latestEntry = LedgerEntry::where('ledger_id', $evaluationLedgerId)
                ->where('person_id', $person->id)
                ->orderBy('id', 'desc')
                ->first();

            $needsEvaluation = false;
            if (!$latestEntry) {
                $needsEvaluation = true;
            } else {
                $decisionDateValue = LedgerEntryValue::where('entry_id', $latestEntry->id)
                    ->where('field_id', $decisionDateField->id)
                    ->first();
                
                if ($decisionDateValue && $decisionDateValue->value_date && $decisionDateValue->value_date <= $oneYearAgo) {
                    $needsEvaluation = true;
                }
            }

            if ($needsEvaluation) {
                $exists = Notification::where('category', 'alert')
                    ->where('related_model_id', $person->id)
                    ->where('title', 'موعد تقييم سنوي')
                    ->where('read', false)
                    ->exists();

                if (!$exists) {
                    Notification::create([
                        'type' => 'warning',
                        'title' => 'موعد تقييم سنوي',
                        'message' => "الفرد {$person->name} مستحق للتقييم السنوي (تجاوز 20 سنة خدمة)",
                        'category' => 'alert',
                        'related_model_type' => 'Personnel',
                        'related_model_id' => $person->id,
                        'metadata' => [
                            'ledger_id' => $evaluationLedgerId,
                            'entry_id' => $latestEntry ? $latestEntry->id : null
                        ]
                    ]);
                }
            }
        }
    }

    public function checkMissionsExpiry()
    {
        $setting = NotificationSetting::where('key', 'missions_expiry')->first();
        if ($setting && !$setting->is_enabled) return;

        $missionLedgers = [
            'foreign-ministry-secondment-ledger' => 'secondmentEndDate',
            'external-delegation-ledger' => 'delegationTo',
            'internal-delegation-ledger' => 'delegationTo',
        ];

        $today = Carbon::today();
        $checkDays = [30, 15, 7, 5, 3, 1, 0];

        foreach ($missionLedgers as $ledgerId => $expiryKey) {
            $expiryField = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $expiryKey)
                ->first();

            if (!$expiryField) continue;

            foreach ($checkDays as $days) {
                $targetDate = $today->copy()->addDays($days)->format('Y-m-d');
                
                $entries = LedgerEntry::where('ledger_id', $ledgerId)
                    ->whereHas('values', function($q) use ($expiryField, $targetDate) {
                        $q->where('field_id', $expiryField->id)
                          ->where('value_date', $targetDate);
                    })
                    ->with('person')
                    ->get();

                foreach ($entries as $entry) {
                    if (!$entry->person) continue;

                    $message = $days == 0 
                        ? "انتهت مأمورية الفرد: {$entry->person->name} اليوم"
                        : "باقي {$days} يوم على انتهاء مأمورية الفرد: {$entry->person->name}";

                    // Check if notification already exists
                    $exists = Notification::where('category', 'alert')
                        ->where('related_model_id', $entry->person->id)
                        ->where('metadata->target_date', $targetDate)
                        ->where('metadata->ledger_id', $ledgerId)
                        ->where('title', 'تنبيه انتهاء مأمورية')
                        ->exists();

                    if (!$exists) {
                        Notification::create([
                            'type' => 'warning',
                            'title' => 'تنبيه انتهاء مأمورية',
                            'message' => $message,
                            'category' => 'alert',
                            'related_model_type' => 'Personnel',
                            'related_model_id' => $entry->person->id,
                            'metadata' => [
                                'target_date' => $targetDate, 
                                'days_remaining' => $days,
                                'ledger_id' => $ledgerId,
                                'entry_id' => $entry->id
                            ]
                        ]);
                    }
                }
            }
        }
    }
    public function checkPersonnelLicenseExpiry()
    {
        $setting = NotificationSetting::where('key', 'license_expiry')->first();
        if ($setting && !$setting->is_enabled) return;

        $fiveDaysFromNow = Carbon::today()->addDays(5)->format('Y-m-d');
        $today = Carbon::today()->format('Y-m-d');

        // Find personnel whose license expires in 5 days or less, and hasn't supposedly been notified for this specific expiry
        $personnel = Personnel::where('license_expiry_date', '<=', $fiveDaysFromNow)
            ->where('license_expiry_date', '>=', $today)
            ->get();

        foreach ($personnel as $person) {
            $this->checkSinglePersonnelLicenseExpiry($person);
        }
    }

    public function checkSinglePersonnelLicenseExpiry(Personnel $person)
    {
        if (!$person->license_expiry_date) return;

        $fiveDaysFromNow = Carbon::today()->addDays(5);
        $today = Carbon::today();
        
        $expiryDate = $person->license_expiry_date;
        
        if ($expiryDate->gt($fiveDaysFromNow) || $expiryDate->lt($today)) {
            return;
        }

        $expiryDateStr = $expiryDate->format('Y-m-d');
        $daysRemaining = $today->diffInDays($expiryDate, false);
        
        $message = "باقي {$daysRemaining} أيام على انتهاء رخصة قيادة الفرد: {$person->name}";
        if ($daysRemaining == 0) {
            $message = "رخصة قيادة الفرد: {$person->name} تنتهي اليوم";
        }

        // Check if we already created a notification for this specific person and this specific expiry date
        $exists = Notification::where('category', 'alert')
            ->where('related_model_id', $person->id)
            ->where('metadata->expiry_date', $expiryDateStr)
            ->where('title', 'تنبيه رخصة قيادة')
            ->exists();

        if (!$exists) {
            Notification::create([
                'type' => 'warning',
                'title' => 'تنبيه رخصة قيادة',
                'message' => $message,
                'category' => 'alert',
                'related_model_type' => 'Personnel',
                'related_model_id' => $person->id,
                'metadata' => [
                    'expiry_date' => $expiryDateStr,
                    'target_date' => $expiryDateStr,
                    'days_remaining' => $daysRemaining,
                    'source' => 'personnel_field'
                ]
            ]);
        }
    }

    public function checkVacationsExpiry()
    {
        $setting = NotificationSetting::where('key', 'vacations_expiry')->first();
        if ($setting && !$setting->is_enabled) return;

        $vacationLedgers = [
            'annual-vacation-ledger' => 'vacationTo',
            'casual-vacation-ledger' => 'vacationTo',
            'sick-vacation-ledger' => 'vacationTo',
            'exceptional-vacation-ledger' => 'vacationTo',
        ];

        $today = Carbon::today();
        $checkDays = [7, 3, 1, 0];

        foreach ($vacationLedgers as $ledgerId => $expiryKey) {
            $expiryField = LedgerField::where('ledger_id', $ledgerId)
                ->where('key', $expiryKey)
                ->first();

            if (!$expiryField) continue;

            foreach ($checkDays as $days) {
                $targetDate = $today->copy()->addDays($days)->format('Y-m-d');
                
                $entries = LedgerEntry::where('ledger_id', $ledgerId)
                    ->whereHas('values', function($q) use ($expiryField, $targetDate) {
                        $q->where('field_id', $expiryField->id)
                          ->where('value_date', $targetDate);
                    })
                    ->with('person')
                    ->get();

                foreach ($entries as $entry) {
                    if (!$entry->person) continue;

                    $message = $days == 0 
                        ? "تنتهي إجازة الفرد: {$entry->person->name} اليوم"
                        : "باقي {$days} يوم على انتهاء إجازة الفرد: {$entry->person->name}";

                    $exists = Notification::where('category', 'alert')
                        ->where('related_model_id', $entry->person->id)
                        ->where('metadata->target_date', $targetDate)
                        ->where('metadata->ledger_id', $ledgerId)
                        ->where('title', 'تنبيه انتهاء إجازة')
                        ->exists();

                    if (!$exists) {
                        Notification::create([
                            'type' => 'info',
                            'title' => 'تنبيه انتهاء إجازة',
                            'message' => $message,
                            'category' => 'alert',
                            'related_model_type' => 'Personnel',
                            'related_model_id' => $entry->person->id,
                            'metadata' => [
                                'target_date' => $targetDate, 
                                'days_remaining' => $days,
                                'ledger_id' => $ledgerId,
                                'entry_id' => $entry->id
                            ]
                        ]);
                    }
                }
            }
        }
    }

    public function notifySecretMonitoringAdded($secretMonitoring)
    {
        $setting = NotificationSetting::where('key', 'secret_monitoring_added')->first();
        if ($setting && !$setting->is_enabled) return;

        if (!$secretMonitoring->person) return;

        Notification::create([
            'type' => 'warning',
            'title' => 'ملاحظة سرية جديدة',
            'message' => "تم إضافة ملاحظة سرية للفرد: {$secretMonitoring->person->name}",
            'category' => 'update',
            'related_model_type' => 'SecretMonitoring',
            'related_model_id' => $secretMonitoring->id,
            'metadata' => [
                'person_id' => $secretMonitoring->person_id,
                'person_name' => $secretMonitoring->person->name,
            ]
        ]);
    }

    public function notifyTeamCreated($team)
    {
        $setting = NotificationSetting::where('key', 'team_created')->first();
        if ($setting && !$setting->is_enabled) return;

        Notification::create([
            'type' => 'success',
            'title' => 'فريق جديد',
            'message' => "تم إنشاء فريق جديد: {$team->name}",
            'category' => 'update',
            'related_model_type' => 'Team',
            'related_model_id' => $team->id,
            'metadata' => [
                'team_name' => $team->name,
                'team_type' => $team->type,
            ]
        ]);
    }

    public function notifyTeamCompleted($team)
    {
        $setting = NotificationSetting::where('key', 'team_completed')->first();
        if ($setting && !$setting->is_enabled) return;

        Notification::create([
            'type' => 'info',
            'title' => 'انتهاء مهمة فريق',
            'message' => "تم إنهاء مهمة الفريق: {$team->name}",
            'category' => 'update',
            'related_model_type' => 'Team',
            'related_model_id' => $team->id,
            'metadata' => [
                'team_name' => $team->name,
                'completed_at' => now()->format('Y-m-d H:i:s'),
            ]
        ]);
    }

    public function notifyVacationAdded($person, $typeLabel)
    {
        $setting = NotificationSetting::where('key', 'vacation_added')->first();
        if ($setting && !$setting->is_enabled) return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة إجازة',
            'message' => "تم إضافة إجازة ({$typeLabel}) للفرد: {$person->name}",
            'category' => 'update',
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'vacation_type' => $typeLabel,
            ]
        ]);
    }

    public function notifyMissionAdded($person, $ledgerName)
    {
        $setting = NotificationSetting::where('key', 'mission_added')->first();
        if ($setting && !$setting->is_enabled) return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة مأمورية',
            'message' => "تم إضافة مأمورية جديدة ({$ledgerName}) للفرد: {$person->name}",
            'category' => 'update',
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'mission_type' => $ledgerName,
            ]
        ]);
    }

    public function notifySecondmentAdded($person, $ledgerName)
    {
        $setting = NotificationSetting::where('key', 'secondment_added')->first();
        if ($setting && !$setting->is_enabled) return;

        Notification::create([
            'type' => 'success',
            'title' => 'إضافة ندب/إعارة',
            'message' => "تم إضافة ندب/إعارة ({$ledgerName}) للفرد: {$person->name}",
            'category' => 'update',
            'related_model_type' => 'Personnel',
            'related_model_id' => $person->id,
            'metadata' => [
                'person_name' => $person->name,
                'secondment_type' => $ledgerName,
            ]
        ]);
    }

    public function checkWeaponsBanMedicalLiftDate()
    {
        $setting = NotificationSetting::where('key', 'medical_ban_lift_date')->first();
        if ($setting && !$setting->is_enabled) return;

        $ledgerId = 'weapons-ban-medical-ledger';
        $liftDateField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'liftDate')
            ->first();

        if (!$liftDateField) return;

        $today = Carbon::today();
        $checkDays = [7, 6, 5, 4, 3, 2, 1, 0];

        foreach ($checkDays as $days) {
            $targetDate = $today->copy()->addDays($days)->format('Y-m-d');
            
            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->whereHas('values', function($q) use ($liftDateField, $targetDate) {
                    $q->where('field_id', $liftDateField->id)
                      ->where('value_date', $targetDate);
                })
                ->with('person')
                ->get();

            foreach ($entries as $entry) {
                if (!$entry->person) continue;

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
                            'entry_id' => $entry->id
                        ]
                    ]);
                }
            }
        }
    }

    public function checkReminders()
    {
        $now = now();
        $reminders = \App\Models\Reminder::where('is_active', true)
            ->where('remind_at', '<=', $now)
            ->with(['person', 'user'])
            ->get();

        foreach ($reminders as $reminder) {
            $metadata = [
                'remind_at' => $reminder->remind_at->toDateTimeString(),
                'frequency' => $reminder->frequency,
                'person_name' => $reminder->person ? $reminder->person->name : null,
            ];

            // If reminder is linked to a LedgerEntry, add redirect information
            if ($reminder->related_model_type === 'App\Models\LedgerEntry' || $reminder->related_model_type === 'LedgerEntry') {
                $entry = \App\Models\LedgerEntry::find($reminder->related_model_id);
                if ($entry) {
                    $metadata['ledger_id'] = $entry->ledger_id;
                    $metadata['entry_id'] = $entry->id;
                }
            } elseif ($reminder->related_model_type === 'App\Models\Team' || $reminder->related_model_type === 'Team') {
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
