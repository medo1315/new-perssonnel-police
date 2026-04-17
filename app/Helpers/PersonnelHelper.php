<?php

namespace App\Helpers;

use App\Models\LedgerEntry;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\Rest;

class PersonnelHelper
{
    private static $fieldCache = null;

    /**
     * الحالات التي يُسمح فيها بإضافة قيود (راحة / غياب / أجازة) دون رفض.
     * «ندب داخلي» يُعامَل مثل «في العمل» لأغراض التسجيل.
     */
    const WORK_COMPATIBLE_STATUSES = [
        'في العمل',
        'ندب داخلي',
        'ندب خارجي'
    ];

    /**
     * Validate that a personnel is in a work-compatible status before adding records.
     * Returns null if valid, or a JSON response (422) if not.
     */
    public static function validateWorkStatus($personnelId, $targetDate = null)
    {
        $status = self::getCurrentStatus($personnelId, $targetDate);
        if (!in_array($status['label'], self::WORK_COMPATIBLE_STATUSES)) {
            $person = \App\Models\Personnel::find($personnelId);
            $personName = $person ? $person->name : 'غير معروف';
            $dateContext = $targetDate ? " في تاريخ " . \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($targetDate)->format('Y/m/d')) : " الحالية";
            return response()->json([
                'success' => false,
                'message' => "لا يمكن إضافة قيد لهذا الفرد ({$personName}) لأن حالته{$dateContext}: {$status['label']}",
            ], 422);
        }
        return null;
    }

    /**
     * Validate that multiple personnel are all in work-compatible statuses.
     * Returns null if all valid, or a JSON response (422) listing non-working members.
     */
    public static function validateMultipleWorkStatus(array $personnelIds, $targetDate = null)
    {
        $invalidMembers = [];
        foreach ($personnelIds as $pid) {
            $status = self::getCurrentStatus($pid, $targetDate);
            if (!in_array($status['label'], self::WORK_COMPATIBLE_STATUSES)) {
                $person = \App\Models\Personnel::find($pid);
                $personName = $person ? $person->name : 'غير معروف';
                $invalidMembers[] = "{$personName} (حالته: {$status['label']})";
            }
        }

        if (!empty($invalidMembers)) {
            $dateContext = $targetDate ? " في تاريخ " . \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($targetDate)->format('Y/m/d')) : '';
            return response()->json([
                'success' => false,
                'message' => 'الأفراد التاليون ليسوا في حالة "في العمل"' . $dateContext . ' ولا يمكن إضافتهم',
                'conflicting' => $invalidMembers,
            ], 422);
        }
        return null;
    }

    /**
     * Get current status of a personnel based on ledger entries
     */
    public static function getCurrentStatus($personnelId, $targetDate = null)
    {
        $today = $targetDate ? Carbon::parse($targetDate)->format('Y-m-d') : Carbon::today()->format('Y-m-d');

        
        if (self::$fieldCache === null) {
            self::initializeFieldCache();
        }



        foreach (self::$fieldCache as $config) {
            $ledgerId = $config['ledger_id'];
            $fromId = $config['from_id'];
            $toId = $config['to_id'];
            $resultId = $config['result_id'] ?? null;

            // Fast query to check if there is an overlapping entry
            $query = DB::table('ledger_entries as le')
                ->join('ledger_entry_values as v_from', function($join) use ($fromId) {
                    $join->on('le.id', '=', 'v_from.entry_id')
                         ->where('v_from.field_id', '=', $fromId);
                })
                ->leftJoin('ledger_entry_values as v_to', function($join) use ($toId) {
                    $join->on('le.id', '=', 'v_to.entry_id')
                         ->where('v_to.field_id', '=', $toId);
                })
                ->where('le.person_id', $personnelId)
                ->where('le.ledger_id', $ledgerId)
                ->whereDate('v_from.value_date', '<=', $today);

            // If a result field exists, filter out completed entries (those with a result)
            if ($resultId) {
                $query->leftJoin('ledger_entry_values as v_res', function($join) use ($resultId) {
                    $join->on('le.id', '=', 'v_res.entry_id')
                         ->where('v_res.field_id', '=', $resultId);
                })
                ->where(function($q) {
                    $q->whereNull('v_res.value_string')
                      ->orWhere('v_res.value_string', '=', '');
                });
            }

            $ongoingTypes = ['منقطع', 'مأمورية داخلية', 'مأمورية خارجية', 'حفظ سلام', 'ندب داخلي', 'ندب خارجي', 'إعارة خارجية', 'فرقة', 'موقوف'];
            if (in_array($config['type'], $ongoingTypes)) {
                // For these types, if returnDate is null or > today, they are in that state
                $query->where(function($q) use ($today) {
                    $q->whereDate('v_to.value_date', '>', $today)
                      ->orWhereNull('v_to.value_date');
                });
            } else {
                $query->whereDate('v_to.value_date', '>', $today);
            }

            $result = $query->select('v_to.value_date as to_date')->first();

            if ($result) {
                $targetUrl = null;
                switch ($config['type']) {
                    case 'مأمورية داخلية': $targetUrl = route('missions.index') . '?tab=internal'; break;
                    case 'مأمورية خارجية': $targetUrl = route('missions.index') . '?tab=external'; break;
                    case 'حفظ سلام': $targetUrl = route('missions.index') . '?tab=peacekeeping'; break;
                    case 'مأمورية يومية': $targetUrl = route('missions.index') . '?tab=daily'; break;
                    case 'ندب داخلي': $targetUrl = route('secondments.index') . '?tab=internal-delegation-ledger'; break;
                    case 'ندب خارجي': $targetUrl = route('secondments.index') . '?tab=external-delegation-ledger'; break;
                    case 'إعارة خارجية': $targetUrl = route('secondments.index') . '?tab=foreign-ministry-secondment-ledger'; break;
                    case 'أجازة': $targetUrl = route('vacations.index'); break;
                    case 'فرقة': 
                    case 'فرقة تخصصية': 
                    case 'حصر الفرق التعليمية (أمناء ومساعدين)':
                    case 'حصر الفرق التعليمية (ضباط)':
                    case 'حصر الفرق التعليمية (مجندين)':
                        $targetUrl = route('teams.index') . '?tab=teams'; break;
                    default: $targetUrl = route('ledgers.view', ['id' => $ledgerId]);
                }

                $label = $config['type'];
                
                // For compatible statuses, check for secondary conditions (Rest, Absence, Vacations)
                $normLabel = \App\Helpers\ArabicHelper::normalize($label);
                $compatibleStatuses = array_map(fn($s) => \App\Helpers\ArabicHelper::normalize($s), [
                    'ندب داخلي', 'ندب خارجي', 'إعارة خارجية', 'مأمورية داخلية', 'مأمورية خارجية', 'حفظ سلام', 'مأمورية يومية'
                ]);

                if (in_array($normLabel, $compatibleStatuses)) {
                    $secondary = null;
                    

                    // 2. Check for active rest
                    if ($rest = Rest::query()->where('personnel_id', $personnelId)->activeOn($today)->orderByDesc('to_date')->first()) {
                        $secondary = 'راحة';
                        if ($rest->to_date) $secondary .= ' حتى ' . \App\Helpers\ArabicHelper::arabicDigits(optional($rest->to_date)->format('Y/m/d'));
                    } 
                    // 3. Check for absence
                    elseif (DB::table('absences')->where('personnel_id', $personnelId)->where('date', $today)->exists()) {
                        $secondary = 'غياب';
                    }
                    // 4. Check for vacations
                    else {
                        // Check annual/emergency/sick/special leave ledgers
                        $vacationLedgers = ['annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger'];
                        $vacation = DB::table('ledger_entries as le_sec')
                            ->join('ledger_entry_values as v1', 'le_sec.id', '=', 'v1.entry_id')
                            ->join('ledger_entry_values as v2', 'le_sec.id', '=', 'v2.entry_id')
                            ->where('le_sec.person_id', $personnelId)
                            ->whereIn('le_sec.ledger_id', $vacationLedgers)
                            ->where('v1.field_id', '>', 0) 
                            ->whereDate('v1.value_date', '<=', $today)
                            ->where(function($q) use ($today) {
                                $q->whereDate('v2.value_date', '>', $today)
                                  ->orWhereNull('v2.value_date');
                            })
                            ->select('v2.value_date as to_date')
                            ->first();
                        
                        if ($vacation) {
                            $secondary = 'أجازة';
                            if ($vacation->to_date) $secondary .= ' حتى ' . \App\Helpers\ArabicHelper::arabicDigits(\Carbon\Carbon::parse($vacation->to_date)->format('Y/m/d'));
                        }
                    }

                    if ($secondary) {
                        $label .= ' - ' . $secondary;
                    }
                }

                return [
                    'label' => $label,
                    'color' => $config['color'],
                    'until' => $result->to_date,
                    'ledger_id' => $ledgerId,
                    'target_url' => $targetUrl
                ];
            }
        }



        // Check for active rest (lower priority than ledgers)
        $activeRest = Rest::query()
            ->where('personnel_id', $personnelId)
            ->activeOn($today)
            ->orderByDesc('to_date')
            ->first();

        if ($activeRest) {
            return [
                'label' => 'راحة',
                'color' => 'indigo',
                'until' => optional($activeRest->to_date)->format('Y-m-d'),
                'ledger_id' => 'rest',
                'target_url' => route('rests.index') . '?tab=current',
            ];
        }


        return [
            'label' => 'في العمل',
            'color' => 'slate',
            'ledger_id' => null,
            'target_url' => null
        ];
    }

    public static function secondaryStatusSql($today, $includeDates = true)
    {
        $restDateSql = $includeDates ? "CONCAT(' - راحة', (SELECT IF(to_date IS NOT NULL, CONCAT(' حتى ', DATE_FORMAT(to_date, '%Y/%m/%d')), '') FROM rests r_sec2 WHERE r_sec2.personnel_id = personnel.id AND r_sec2.from_date <= '{$today}' AND (r_sec2.to_date IS NULL OR r_sec2.to_date >= '{$today}') ORDER BY to_date DESC LIMIT 1))" : "' - راحة'";
        
        $vacationDateSql = $includeDates ? "
                CONCAT(' - أجازة', (
                    SELECT IF(v2b_sec.value_date IS NOT NULL, CONCAT(' حتى ', DATE_FORMAT(v2b_sec.value_date, '%Y/%m/%d')), '') FROM ledger_entries le2b_sec 
                    JOIN ledger_entry_values v1b_sec ON le2b_sec.id = v1b_sec.entry_id 
                    JOIN ledger_entry_values v2b_sec ON le2b_sec.id = v2b_sec.entry_id 
                    WHERE le2b_sec.person_id = personnel.id 
                    AND le2b_sec.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger')
                    AND v1b_sec.value_date <= '{$today}' AND (v2b_sec.value_date IS NULL OR v2b_sec.value_date > '{$today}')
                    ORDER BY v2b_sec.value_date DESC LIMIT 1
                ))" : "' - أجازة'";

        return "(CASE 
            WHEN EXISTS (SELECT 1 FROM rests r_sec WHERE r_sec.personnel_id = personnel.id AND r_sec.from_date <= '{$today}' AND (r_sec.to_date IS NULL OR r_sec.to_date >= '{$today}')) THEN 
                {$restDateSql}
            WHEN EXISTS (SELECT 1 FROM absences a_sec WHERE a_sec.personnel_id = personnel.id AND a_sec.date = '{$today}') THEN ' - غياب'
            WHEN EXISTS (
                SELECT 1 FROM ledger_entries le_sec 
                JOIN ledger_entry_values v1_sec ON le_sec.id = v1_sec.entry_id 
                JOIN ledger_entry_values v2_sec ON le_sec.id = v2_sec.entry_id 
                WHERE le_sec.person_id = personnel.id 
                AND le_sec.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger')
                AND v1_sec.value_date <= '{$today}' AND (v2_sec.value_date IS NULL OR v2_sec.value_date > '{$today}')
            ) THEN 
                {$vacationDateSql}
            ELSE ''
        END)";
    }

    private static function initializeFieldCache()
    {
        $ledgerConfigs = [
            // Absence (High priority)
            ['id' => 'absent-personnel-ledger', 'type' => 'منقطع', 'color' => 'amber', 'from' => 'absenceDate', 'to' => 'returnDate'],

            // Suspended
            ['id' => 'suspended-personnel-ledger', 'type' => 'موقوف', 'color' => 'fuchsia', 'from' => 'hireDate', 'to' => 'returnToWorkDate'],

            // Penalties (Very high priority for awareness)
            ['id' => 'major-penalties-ledger', 'type' => 'جزاء كبري', 'color' => 'red', 'from' => 'date', 'to' => 'date'],
            ['id' => 'minor-penalties-ledger', 'type' => 'جزاء صغري', 'color' => 'orange', 'from' => 'penaltyDate', 'to' => 'penaltyDate'],
            
            // Secondments (Delegations)
            ['id' => 'internal-delegation-ledger', 'type' => 'ندب داخلي', 'color' => 'blue', 'from' => 'delegationFrom', 'to' => 'delegationTo'],
            ['id' => 'external-delegation-ledger', 'type' => 'ندب خارجي', 'color' => 'blue', 'from' => 'delegationFrom', 'to' => 'delegationTo'],
            ['id' => 'foreign-ministry-secondment-ledger', 'type' => 'إعارة خارجية', 'color' => 'blue', 'from' => 'secondmentStartDate', 'to' => 'secondmentEndDate'],

            // Vacations
            ['id' => 'annual-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'emergency-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'sick-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'special-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'durationFrom', 'to' => 'durationTo'],
            
            // Courses/Teams (Highest priority in this category)
            ['id' => 'promotion-training-groups-ledger', 'type' => 'فرقة', 'color' => 'blue', 'from' => 'startDate', 'to' => 'endDate', 'result' => 'result'],
            ['id' => 'specialized-training-courses-ledger', 'type' => 'فرقة تخصصية', 'color' => 'blue', 'from' => 'courseStartDate', 'to' => 'courseStartDate'], // Some don't have end date in seeder
            ['id' => 'educational-teams-assistants-ledger', 'type' => 'حصر الفرق التعليمية (أمناء ومساعدين)', 'color' => 'slate', 'from' => 'durationFrom', 'to' => 'durationTo'],
            ['id' => 'educational-teams-officers-ledger', 'type' => 'حصر الفرق التعليمية (ضباط)', 'color' => 'slate', 'from' => 'durationFrom', 'to' => 'durationTo'],
            ['id' => 'educational-teams-soldiers-ledger', 'type' => 'حصر الفرق التعليمية (مجندين)', 'color' => 'slate', 'from' => 'durationFrom', 'to' => 'durationTo'],
            
            // Missions
            ['id' => 'daily-mission-ledger', 'type' => 'مأمورية يومية', 'color' => 'blue', 'from' => 'travelDate', 'to' => 'returnDate'],
            ['id' => 'internal-mission-ledger', 'type' => 'مأمورية داخلية', 'color' => 'emerald', 'from' => 'travelDate', 'to' => 'returnDate'],
            ['id' => 'external-mission-ledger', 'type' => 'مأمورية خارجية', 'color' => 'teal', 'from' => 'travelDate', 'to' => 'returnDate'],
            ['id' => 'peacekeeping-mission-ledger', 'type' => 'حفظ سلام', 'color' => 'purple', 'from' => 'travelDate', 'to' => 'returnDate'],
        ];

        self::$fieldCache = [];

        foreach ($ledgerConfigs as $config) {
            $ledgerId = $config['id'];
            $fId = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', $config['from'])->value('id');
            $tId = DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', $config['to'])->value('id');
            $resId = isset($config['result']) ? DB::table('ledger_fields')->where('ledger_id', $ledgerId)->where('key', $config['result'])->value('id') : null;
            
            if ($fId && $tId) {
                self::$fieldCache[] = [
                    'ledger_id' => $ledgerId,
                    'type' => $config['type'],
                    'color' => $config['color'],
                    'from_id' => $fId,
                    'to_id' => $tId,
                    'result_id' => $resId
                ];
            }
        }
    }
}
