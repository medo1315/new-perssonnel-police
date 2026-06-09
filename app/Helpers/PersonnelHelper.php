<?php

namespace App\Helpers;

use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PersonnelHelper
{
    private static $statusFieldIds = null;

    /**
     * الحالات التي يُسمح فيها بإضافة قيود (راحة / غياب / أجازة) دون رفض.
     * «ندب داخلي» يُعامَل مثل «في العمل» لأغراض التسجيل.
     */
    const WORK_COMPATIBLE_STATUSES = [
        'في العمل',
        'ندب داخلي',
        'ندب خارجي',
        'مأمورية'
    ];

    /**
     * Validate that a personnel is in a work-compatible status before adding records.
     * Returns null if valid, or a JSON response (422) if not.
     */
    public static function validateWorkStatus($personnelId, $targetDate = null, $ledgerId = null, $ignoreRestId = null)
    {
        // Exception: External Transfer and Administrative/Penalties ledgers can be recorded regardless of current status
        $exemptLedgers = [
            'external-departments-transfers-ledger',
            'external_departments_transfers_ledger',
            'penalties-clearance-ledger',
            'minor-penalties-ledger',
            'major-penalties-ledger',
            'disciplinary-cases-register-ledger',
            'judicial-follow-up-ledger',
            'memorandum-census-ledger',
            'evaluations-ledger',
            'secret-reports-ledger',
            'service-termination-evaluation-ledger',
        ];
        if ($ledgerId && in_array($ledgerId, $exemptLedgers, true)) {
            return null;
        }

        $status = self::getCurrentStatus($personnelId, $targetDate, $ignoreRestId);
        $label = $status['label'];

        // If registering a vacation, rest, or absence, allow bypassing if current status is team, mission, or delegation
        $isTargetVacationRestOrAbsence = self::isVacationLedger($ledgerId) || request()->is('*rests*') || request()->is('*absences*') || request()->is('*vacations*');
        if ($isTargetVacationRestOrAbsence) {
            foreach (['فرقة', 'مأمورية', 'ندب', 'إنتداب'] as $bStatus) {
                if (str_contains($label, $bStatus)) {
                    return null; // Bypass!
                }
            }
        }

        // If we are registering anything in other ledgers (not vacation ledgers),
        // and the person is on vacation, mission, rest, delegation, team, or hospital,
        // we explicitly allow it as per the user's request.
        // Exception: if person is on vacation, they cannot take another vacation, delegation, or mission.
        $isVacation = self::isVacationLedger($ledgerId);
        $isDelegation = in_array($ledgerId, [
            'internal-delegation-ledger',
            'external-delegation-ledger',
            'foreign-ministry-secondment-ledger',
        ]);
        $isMission = in_array($ledgerId, [
            'internal-mission-ledger',
            'external-mission-ledger',
            'peacekeeping-mission-ledger',
            'daily-mission-ledger',
        ]);

        $isPersonOnVacation = false;
        foreach (['أجازة', 'دورية', 'طارئة', 'مرضية', 'خاصة', 'حج وعمرة', 'عمرة'] as $vacLabel) {
            if (str_contains($label, $vacLabel)) {
                $isPersonOnVacation = true;
                break;
            }
        }

        if ($isPersonOnVacation && ($isVacation || $isDelegation || $isMission)) {
            $person = \App\Models\Personnel::find($personnelId);
            $personName = $person ? $person->name : 'غير معروف';
            $targetType = $isDelegation ? 'انتداب' : ($isMission ? 'مأمورية' : 'أجازة');
            return response()->json([
                'success' => false,
                'message' => "لا يمكن تسجيل {$targetType} لهذا الفرد ({$personName}) لأنه بالفعل في ({$label})",
            ], 422);
        }

        if (!$isVacation && !$isDelegation && !$isMission) {
            $allowedAwayStatuses = ['أجازة', 'راحة', 'مأمورية', 'ندب', 'فرقة', 'مستشفى'];
            foreach ($allowedAwayStatuses as $awayStatus) {
                if (str_contains($label, $awayStatus)) {
                    return null; // Allowed!
                }
            }
        }
        
        $isCompatible = false;
        foreach (self::WORK_COMPATIBLE_STATUSES as $compatible) {
            if (str_contains($label, $compatible)) {
                $isCompatible = true;
                break;
            }
        }

        // استثناء للفرق: يُسمح بالأجازات والندب الداخلي بصرف النظر عن الحالة المعروضة
        if (!$isCompatible) {
            $isInActiveTeam = \Illuminate\Support\Facades\DB::table('team_personnel')
                ->join('teams', 'team_personnel.team_id', '=', 'teams.id')
                ->where('team_personnel.personnel_id', $personnelId)
                ->where('teams.status', 'active')
                ->exists();

            if ($isInActiveTeam) {
                $allowedForTeams = [
                    'internal-delegation-ledger',
                    'annual-leave-ledger',
                    'emergency-leave-ledger',
                    'sick-leave-ledger',
                    'special-leave-ledger',
                    'disease-reporting-ledger'
                ];
                if ($ledgerId && in_array($ledgerId, $allowedForTeams)) {
                    $isCompatible = true;
                }
            }
        }

        if (!$isCompatible) {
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
    public static function validateMultipleWorkStatus(array $personnelIds, $targetDate = null, $ledgerId = null, $ignoreRestId = null)
    {
        // Exception: External Transfer and Administrative/Penalties ledgers can be recorded regardless of current status
        $exemptLedgers = [
            'external-departments-transfers-ledger',
            'external_departments_transfers_ledger',
            'penalties-clearance-ledger',
            'minor-penalties-ledger',
            'major-penalties-ledger',
            'disciplinary-cases-register-ledger',
            'judicial-follow-up-ledger',
            'memorandum-census-ledger',
            'evaluations-ledger',
            'secret-reports-ledger',
            'service-termination-evaluation-ledger',
        ];
        if ($ledgerId && in_array($ledgerId, $exemptLedgers, true)) {
            return null;
        }

        $isTargetVacationRestOrAbsence = self::isVacationLedger($ledgerId) || request()->is('*rests*') || request()->is('*absences*') || request()->is('*vacations*');

        $invalidMembers = [];
        foreach ($personnelIds as $pid) {
            $status = self::getCurrentStatus($pid, $targetDate, $ignoreRestId);
            $label = $status['label'];
            
            if ($isTargetVacationRestOrAbsence) {
                $isBypassed = false;
                foreach (['فرقة', 'مأمورية', 'ندب', 'إنتداب'] as $bStatus) {
                    if (str_contains($label, $bStatus)) {
                        $isBypassed = true;
                        break;
                    }
                }
                if ($isBypassed) {
                    continue; // Bypass!
                }
            }

            $isCompatible = false;
            foreach (self::WORK_COMPATIBLE_STATUSES as $compatible) {
                if (str_contains($label, $compatible)) {
                    $isCompatible = true;
                    break;
                }
            }

            // استثناء للفرق: يُسمح بالأجازات والندب الداخلي بصرف النظر عن الحالة المعروضة
            if (!$isCompatible) {
                $isInActiveTeam = \Illuminate\Support\Facades\DB::table('team_personnel')
                    ->join('teams', 'team_personnel.team_id', '=', 'teams.id')
                    ->where('team_personnel.personnel_id', $pid)
                    ->where('teams.status', 'active')
                    ->exists();

                if ($isInActiveTeam) {
                    $allowedForTeams = [
                        'internal-delegation-ledger',
                        'annual-leave-ledger',
                        'emergency-leave-ledger',
                        'sick-leave-ledger',
                        'special-leave-ledger',
                        'disease-reporting-ledger'
                    ];
                    if ($ledgerId && in_array($ledgerId, $allowedForTeams)) {
                        $isCompatible = true;
                    }
                }
            }

            if (!$isCompatible) {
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
     * Validate that the target date is not already covered by any active record
     * (rest, absence, hospital, team, or any non-archived ledger entry).
     * Returns null if valid, or a JSON response (422) if the date is already booked.
     */
    public static function validateDateConflict($personnelId, $targetDate, $ledgerId = null, $ignoreEntryId = null)
    {
        if (!$personnelId || !$targetDate) {
            return null;
        }

        $exemptLedgers = [
            'external-departments-transfers-ledger',
            'external_departments_transfers_ledger',
            'penalties-clearance-ledger',
            'minor-penalties-ledger',
            'major-penalties-ledger',
            'disciplinary-cases-register-ledger',
            'judicial-follow-up-ledger',
            'memorandum-census-ledger',
            'evaluations-ledger',
            'secret-reports-ledger',
            'service-termination-evaluation-ledger',
        ];
        if ($ledgerId && in_array($ledgerId, $exemptLedgers, true)) {
            return null;
        }

        $date = Carbon::parse($targetDate)->format('Y-m-d');
        $dateLabel = \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($targetDate)->format('Y/m/d'));

        // 1. Check Rests (راحة)
        $rest = DB::table('rests')
            ->where('personnel_id', $personnelId)
            ->whereDate('from_date', '<=', $date)
            ->where(function ($q) use ($date) {
                $q->whereNull('to_date')->orWhereDate('to_date', '>=', $date);
            })
            ->first();

        if ($rest) {
            return response()->json([
                'success' => false,
                'message' => "عفواً، لا يمكن التسجيل في تاريخ {$dateLabel} لأن الفرد لديه (راحة) مسجلة بالفعل !"
            ], 422);
        }

        // 2. Check Absences (غياب)
        $absence = DB::table('absences')
            ->where('personnel_id', $personnelId)
            ->whereDate('date', $date)
            ->first();

        if ($absence) {
            return response()->json([
                'success' => false,
                'message' => "عفواً، لا يمكن التسجيل في تاريخ {$dateLabel} لوجود (غياب) مسجل للفرد بالفعل !"
            ], 422);
        }

        // 3. Check Hospitals (مستشفى)
        $hospital = DB::table('hospitals')
            ->where('personnel_id', $personnelId)
            ->whereDate('start_date', '<=', $date)
            ->where(function ($q) use ($date) {
                $q->whereNull('end_date')->orWhereDate('end_date', '>=', $date);
            })
            ->first();

        if ($hospital) {
            return response()->json([
                'success' => false,
                'message' => "عفواً، لا يمكن التسجيل في تاريخ {$dateLabel} لتواجد الفرد في (مستشفى) بالفعل !"
            ], 422);
        }

        // 4. Check active Teams (فرقة)
        $isTargetVacationRestOrAbsence = self::isVacationLedger($ledgerId) || request()->is('*rests*') || request()->is('*absences*') || request()->is('*vacations*');
        if (!$isTargetVacationRestOrAbsence) {
            $team = DB::table('team_personnel as tp')
                ->join('teams as t', 'tp.team_id', '=', 't.id')
                ->where('tp.personnel_id', $personnelId)
                ->where('t.status', 'active')
                ->where(function ($q) use ($date) {
                    $q->where(function ($sq) use ($date) {
                        $sq->whereDate('tp.start_date', '<=', $date)
                            ->where(function ($sqq) use ($date) {
                                $sqq->whereNull('tp.end_date')->orWhereDate('tp.end_date', '>=', $date);
                            });
                    })->orWhere(function ($sq) use ($date) {
                        $sq->whereDate('t.start_date', '<=', $date)
                            ->where(function ($sqq) use ($date) {
                                $sqq->whereNull('t.end_date')->orWhereDate('t.end_date', '>=', $date);
                            });
                    });
                })
                ->first();

            if ($team) {
                return response()->json([
                    'success' => false,
                    'message' => "عفواً، لا يمكن التسجيل في تاريخ {$dateLabel} لالتحاق الفرد بـ (فرقة نشطة) بالفعل !"
                ], 422);
            }
        }

        // 5. Check ALL non-archived ledger entries (including delegations/secondments)
        $entries = \App\Models\LedgerEntry::where('person_id', $personnelId)
            ->where('is_archived', false)
            ->when($ignoreEntryId, function ($q) use ($ignoreEntryId) {
                $q->where('id', '!=', $ignoreEntryId);
            })
            ->with(['values.field'])
            ->get();

        foreach ($entries as $entry) {
            // Skip finished missions
            if (str_contains($entry->ledger_id, 'mission')) {
                $hasResult = $entry->values->contains(function ($val) {
                    return $val->field && $val->field->key === 'result' && !empty($val->value_string);
                });
                if ($hasResult) {
                    continue;
                }
            }

            // Skip conflicts with missions and delegations/secondments if registering a vacation/rest/absence
            if ($isTargetVacationRestOrAbsence) {
                $isMissionOrDelegation = str_contains($entry->ledger_id, 'mission') || 
                                        str_contains($entry->ledger_id, 'delegation') || 
                                        str_contains($entry->ledger_id, 'secondment');
                if ($isMissionOrDelegation) {
                    continue;
                }
            }

            list($tStart, $tEnd) = self::getLedgerEntryDates($entry);
            if (!$tStart || !$tEnd) {
                continue;
            }

            if ($date >= $tStart && $date <= $tEnd) {
                $label = match ($entry->ledger_id) {
                    'annual-leave-ledger' => 'أجازة دورية',
                    'sick-leave-ledger' => 'أجازة مرضية',
                    'emergency-leave-ledger' => 'أجازة طارئة',
                    'special-leave-ledger' => 'أجازة خاصة',
                    'hajj-umrah-ledger' => 'أجازة حج وعمرة',
                    'internal-mission-ledger' => 'مأمورية داخلية',
                    'external-mission-ledger' => 'مأمورية خارجية',
                    'peacekeeping-mission-ledger' => 'مأمورية حفظ السلام',
                    'daily-mission-ledger' => 'مأمورية يومية',
                    'internal-delegation-ledger' => 'ندب داخلي',
                    'external-delegation-ledger' => 'ندب خارجي',
                    'foreign-ministry-secondment-ledger' => 'ندب وزارة الخارجية',
                    'absent-personnel-ledger' => 'حالة انقطاع',
                    'suspended-personnel-ledger' => 'حالة إيقاف عن العمل',
                    default => 'حالة نشطة أخرى'
                };
                return response()->json([
                    'success' => false,
                    'message' => "عفواً، لا يمكن التسجيل في تاريخ {$dateLabel} لوجود ($label) سارية بالفعل !"
                ], 422);
            }
        }

        return null;
    }

    /**
     * Get current status of a personnel based on ledger entries
     */
    public static function getCurrentStatus($personnelId, $targetDate = null, $ignoreRestId = null)
    {
        $today = $targetDate ? Carbon::parse($targetDate)->format('Y-m-d') : Carbon::today()->format('Y-m-d');
        $fields = self::getStatusFieldIds();

        $activeTeamExistsSql = "EXISTS (SELECT 1 FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active')";
        $activeTeamEndDateSql = "(SELECT t.end_date FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active' LIMIT 1)";
        $secondaryStatusSql = self::secondaryStatusSql($today, false);

        $absentSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}'))";
        $suspendedSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) <= '{$today}'))";
        $penaltyTodaySql = "EXISTS (SELECT 1 FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND DATE(v.value_date) = '{$today}')";
        $internalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['intDepT']} OR v2.field_id = {$fields['intDepTo']}) AND DATE(v2.value_date) < '{$today}'))";
        $externalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['extDepT']} OR v2.field_id = {$fields['extDepTo']}) AND DATE(v2.value_date) < '{$today}'))";
        $foreignMinistrySql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}'))";
        $absenceSql = "EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}')";
        $vacationSql = "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND ((le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']}) OR (le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']})) AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))";
        $trainingSql = "EXISTS (SELECT 1 FROM ledger_entries le INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le.person_id = personnel.id AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%') AND DATE(v_from.value_date) <= '{$today}' AND ((v_to.value_date IS NULL AND le.ledger_id NOT LIKE '%teams%') OR DATE(v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != ''))";
        $missionSql = "EXISTS (SELECT 1 FROM ledger_entries m_le JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id WHERE m_le.person_id = personnel.id AND m_le.is_archived = false AND (m_le.ledger_id LIKE '%mission%') AND DATE(m_v_from.value_date) <= '{$today}' AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v_res JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result') WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''))";
        
        $restIgnoreSql = $ignoreRestId ? " AND rests.id != {$ignoreRestId}" : "";
        $restSql = "EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}'){$restIgnoreSql})";
        $transferredSql = "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-departments-transfers-ledger' AND le.is_archived = false AND v1.field_id = " . ($fields['extTrF'] ?: 0) . " AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = " . ($fields['extTrT'] ?: 0) . " AND v2.value_date IS NOT NULL AND DATE(v2.value_date) <= '{$today}'))";
        $transferDateValueSql = "(SELECT DATE_FORMAT(v.value_date, '%Y/%m/%d') FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-departments-transfers-ledger' AND v.field_id = {$fields['extTrF']} AND le.is_archived = false AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = " . ($fields['extTrT'] ?: 0) . " AND v2.value_date IS NOT NULL AND DATE(v2.value_date) <= '{$today}') LIMIT 1)";

        $trainingLabelSql = "(SELECT ld.name FROM ledger_entries le2 JOIN ledger_definitions ld ON le2.ledger_id = ld.id INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND DATE(v_from.value_date) <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR DATE(v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";
        $trainingLedgerSql = "(SELECT le2.ledger_id FROM ledger_entries le2 INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND DATE(v_from.value_date) <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR DATE(v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";
        $trainingUntilSql = "(SELECT v_to.value_date FROM ledger_entries le2 INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND DATE(v_from.value_date) <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR DATE(v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";

        $missionLabelSql = "(SELECT CASE 
            WHEN m_le2.ledger_id = 'internal-mission-ledger' THEN 'مأمورية داخلية'
            WHEN m_le2.ledger_id = 'external-mission-ledger' THEN 'مأمورية خارجية'
            WHEN m_le2.ledger_id = 'peacekeeping-mission-ledger' THEN 'مأمورية حفظ السلام'
            WHEN m_le2.ledger_id = 'daily-mission-ledger' THEN 'مأمورية يومية'
            ELSE 'مأمورية'
        END FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND m_le2.is_archived = false AND (m_le2.ledger_id LIKE '%mission%') AND DATE(m_v2_from.value_date) <= '{$today}' AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $missionLedgerSql = "(SELECT m_le2.ledger_id FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND m_le2.is_archived = false AND (m_le2.ledger_id LIKE '%mission%') AND DATE(m_v2_from.value_date) <= '{$today}' AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $missionUntilSql = "(SELECT m_v2_to.value_date FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND m_le2.is_archived = false AND (m_le2.ledger_id LIKE '%mission%') AND DATE(m_v2_from.value_date) <= '{$today}' AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $penaltyLedgerSql = "(SELECT le.ledger_id FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND DATE(v.value_date) = '{$today}' LIMIT 1)";

        $absentUntilSql = "(SELECT v2.value_date FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['absT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['absT']} AND DATE(v3.value_date) <= '{$today}') LIMIT 1)";
        $suspendedUntilSql = "(SELECT v2.value_date FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['susT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['susT']} AND DATE(v3.value_date) <= '{$today}') LIMIT 1)";
        $internalDelegationUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['intDepT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['intDepT']} AND DATE(v3.value_date) < '{$today}') LIMIT 1)";
        $externalDelegationUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['extDepT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['extDepT']} AND DATE(v3.value_date) < '{$today}') LIMIT 1)";
        $foreignMinistryUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']}) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['forMinT']} AND DATE(v3.value_date) < '{$today}') LIMIT 1)";
        $vacationUntilSql = "(SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND DATE(v1b.value_date) <= '{$today}' AND (v2b.value_date IS NULL OR DATE(v2b.value_date) >= '{$today}') LIMIT 1)";
        $restUntilSql = "(SELECT r.to_date FROM rests r WHERE r.personnel_id = personnel.id AND DATE(r.from_date) <= '{$today}' AND (r.to_date IS NULL OR DATE(r.to_date) >= '{$today}') ORDER BY r.to_date DESC LIMIT 1)";

        $statusLabelSql = "
            CASE
                WHEN {$transferredSql} THEN CONCAT('منقول خارجياً من تاريخ ', {$transferDateValueSql})
                WHEN {$absentSql} THEN 'منقطع'
                WHEN {$suspendedSql} THEN 'موقوف'
                WHEN {$missionSql} THEN {$missionLabelSql}
                WHEN {$internalDelegationSql} THEN 'ندب داخلي'
                WHEN {$externalDelegationSql} THEN 'ندب خارجي'
                WHEN {$foreignMinistrySql} THEN 'ندب وزارة الخارجية'
                WHEN {$trainingSql} THEN {$trainingLabelSql}
                WHEN {$activeTeamExistsSql} THEN 'فرقة'
                WHEN {$vacationSql} THEN (SELECT CASE 
                    WHEN le2.ledger_id = 'annual-leave-ledger' THEN 'أجازة دورية' 
                    WHEN le2.ledger_id = 'emergency-leave-ledger' THEN 'أجازة طارئة' 
                    WHEN le2.ledger_id = 'sick-leave-ledger' THEN 'أجازة مرضية' 
                    WHEN le2.ledger_id = 'special-leave-ledger' THEN 'أجازة خاصة' 
                    WHEN le2.ledger_id = 'hajj-umrah-ledger' THEN 'أجازة حج وعمرة' 
                    ELSE 'أجازة' 
                END FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND DATE(v1b.value_date) <= '{$today}' AND (v2b.value_date IS NULL OR DATE(v2b.value_date) >= '{$today}') LIMIT 1)
                WHEN {$absenceSql} THEN 'غياب'
                WHEN {$restSql} THEN 'راحة'
                ELSE 'في العمل'
            END
        ";

        $statusLedgerSql = "
            CASE
                WHEN {$transferredSql} THEN 'external-departments-transfers-ledger'
                WHEN {$absentSql} THEN 'absent-personnel-ledger'
                WHEN {$suspendedSql} THEN 'suspended-personnel-ledger'
                WHEN {$missionSql} THEN {$missionLedgerSql}
                WHEN {$internalDelegationSql} THEN 'internal-delegation-ledger'
                WHEN {$externalDelegationSql} THEN 'external-delegation-ledger'
                WHEN {$foreignMinistrySql} THEN 'foreign-ministry-secondment-ledger'
                WHEN {$trainingSql} THEN {$trainingLedgerSql}
                WHEN {$activeTeamExistsSql} THEN 'team'
                WHEN {$vacationSql} THEN (SELECT le2.ledger_id FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND DATE(v1b.value_date) <= '{$today}' AND (v2b.value_date IS NULL OR DATE(v2b.value_date) >= '{$today}') LIMIT 1)
                WHEN {$absenceSql} THEN 'absence'
                WHEN {$restSql} THEN 'rest'
                ELSE NULL
            END
        ";

        $statusUntilSql = "
            CASE
                WHEN {$transferredSql} THEN NULL
                WHEN {$absentSql} THEN {$absentUntilSql}
                WHEN {$suspendedSql} THEN {$suspendedUntilSql}
                WHEN {$missionSql} THEN {$missionUntilSql}
                WHEN {$internalDelegationSql} THEN {$internalDelegationUntilSql}
                WHEN {$externalDelegationSql} THEN {$externalDelegationUntilSql}
                WHEN {$foreignMinistrySql} THEN {$foreignMinistryUntilSql}
                WHEN {$trainingSql} THEN {$trainingUntilSql}
                WHEN {$activeTeamExistsSql} THEN {$activeTeamEndDateSql}
                WHEN {$vacationSql} THEN {$vacationUntilSql}
                WHEN {$absenceSql} THEN NULL
                WHEN {$restSql} THEN {$restUntilSql}
                ELSE NULL
            END
        ";

        $status = DB::table('personnel')
            ->where('personnel.id', $personnelId)
            ->selectRaw("({$statusLabelSql}) as label")
            ->selectRaw("({$statusLedgerSql}) as ledger_id")
            ->selectRaw("({$statusUntilSql}) as status_until")
            ->first();

        $label = $status->label ?? 'في العمل';
        $label = \App\Helpers\ArabicHelper::arabicDigits($label);
        $ledgerId = $status->ledger_id ?? null;

        return [
            'label' => $label,
            'color' => self::resolveStatusColor($label),
            'until' => $status->status_until ?? null,
            'ledger_id' => $ledgerId,
            'target_url' => self::resolveStatusTargetUrl($label, $ledgerId),
        ];
    }

    public static function secondaryStatusSql($today, $includeDates = true)
    {
        $fields = self::getStatusFieldIds();
        $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
        
        $vacationCondition = "
            ((le_sec.ledger_id = 'annual-leave-ledger' AND v1_sec.field_id = {$fields['annF']} AND v2_sec.field_id = {$fields['annT']}) OR 
             (le_sec.ledger_id = 'emergency-leave-ledger' AND v1_sec.field_id = {$fields['emgF']} AND v2_sec.field_id = {$fields['emgT']}) OR 
             (le_sec.ledger_id = 'sick-leave-ledger' AND v1_sec.field_id = {$fields['sckF']} AND v2_sec.field_id = {$fields['sckT']}) OR 
             (le_sec.ledger_id = 'special-leave-ledger' AND v1_sec.field_id = {$fields['spcF']} AND v2_sec.field_id = {$fields['spcT']}) OR 
             (le_sec.ledger_id = 'hajj-umrah-ledger' AND v1_sec.field_id = {$fields['hajjF']} AND v2_sec.field_id = {$fields['hajjT']}))
        ";

        $vacationCondition2 = str_replace(['le_sec', 'v1_sec', 'v2_sec'], ['le2b_sec', 'v1b_sec', 'v2b_sec'], $vacationCondition);

        $datePart = $isSqlite ? "strftime('%Y/%m/%d', to_date)" : "DATE_FORMAT(to_date, '%Y/%m/%d')";
        $restDateSql = $includeDates ? "CONCAT(' - راحة', COALESCE((SELECT CONCAT(' حتى ', {$datePart}) FROM rests r_sec2 WHERE r_sec2.personnel_id = personnel.id AND DATE(r_sec2.from_date) <= '{$today}' AND (r_sec2.to_date IS NULL OR DATE(r_sec2.to_date) >= '{$today}') ORDER BY to_date DESC LIMIT 1), ''))" : "' - راحة'";
        
        $valDatePart = $isSqlite ? "strftime('%Y/%m/%d', v2b_sec.value_date)" : "DATE_FORMAT(v2b_sec.value_date, '%Y/%m/%d')";
        $hajjTypeFieldId = $fields['hajjType'];
        $vacationLabelSql = "CASE 
            WHEN le2b_sec.ledger_id = 'annual-leave-ledger' THEN 'أجازة دورية'
            WHEN le2b_sec.ledger_id = 'emergency-leave-ledger' THEN 'أجازة طارئة'
            WHEN le2b_sec.ledger_id = 'sick-leave-ledger' THEN 'أجازة مرضية'
            WHEN le2b_sec.ledger_id = 'special-leave-ledger' THEN 'أجازة خاصة'
            WHEN le2b_sec.ledger_id = 'hajj-umrah-ledger' THEN 
                CASE 
                    WHEN (SELECT value_string FROM ledger_entry_values v_type WHERE v_type.entry_id = le2b_sec.id AND v_type.field_id = {$hajjTypeFieldId} LIMIT 1) = 'hajj' THEN 'مأمورية خارجية - حج'
                    ELSE 'أجازة حج وعمرة - عمرة'
                END
            ELSE 'أجازة'
        END";

        $vacationDateSql = $includeDates ? "
                COALESCE((
                    SELECT CONCAT(' - ', {$vacationLabelSql}, COALESCE(CONCAT(' حتى ', {$valDatePart}), '')) 
                    FROM ledger_entries le2b_sec 
                    JOIN ledger_entry_values v1b_sec ON le2b_sec.id = v1b_sec.entry_id 
                    JOIN ledger_entry_values v2b_sec ON le2b_sec.id = v2b_sec.entry_id 
                    WHERE le2b_sec.person_id = personnel.id 
                    AND le2b_sec.is_archived = false
                    AND {$vacationCondition2}
                    AND DATE(v1b_sec.value_date) <= '{$today}' AND (v2b_sec.value_date IS NULL OR DATE(v2b_sec.value_date) >= '{$today}')
                    ORDER BY v2b_sec.value_date DESC LIMIT 1
                ), ' - أجازة')" : "COALESCE((
                    SELECT CONCAT(' - ', {$vacationLabelSql}) 
                    FROM ledger_entries le2b_sec 
                    JOIN ledger_entry_values v1b_sec ON le2b_sec.id = v1b_sec.entry_id 
                    JOIN ledger_entry_values v2b_sec ON le2b_sec.id = v2b_sec.entry_id 
                    WHERE le2b_sec.person_id = personnel.id 
                    AND le2b_sec.is_archived = false
                    AND {$vacationCondition2}
                    AND DATE(v1b_sec.value_date) <= '{$today}' AND (v2b_sec.value_date IS NULL OR DATE(v2b_sec.value_date) >= '{$today}')
                    ORDER BY v2b_sec.value_date DESC LIMIT 1
                ), ' - أجازة')";

        return "(CASE 
            WHEN EXISTS (SELECT 1 FROM rests r_sec WHERE r_sec.personnel_id = personnel.id AND DATE(r_sec.from_date) <= '{$today}' AND (r_sec.to_date IS NULL OR DATE(r_sec.to_date) >= '{$today}')) THEN 
                {$restDateSql}
            WHEN EXISTS (SELECT 1 FROM absences a_sec WHERE a_sec.personnel_id = personnel.id AND DATE(a_sec.date) = '{$today}') THEN ' - غياب'
            WHEN EXISTS (
                SELECT 1 FROM ledger_entries le_sec 
                JOIN ledger_entry_values v1_sec ON le_sec.id = v1_sec.entry_id 
                JOIN ledger_entry_values v2_sec ON le_sec.id = v2_sec.entry_id 
                WHERE le_sec.person_id = personnel.id 
                AND le_sec.is_archived = false
                AND {$vacationCondition}
                AND DATE(v1_sec.value_date) <= '{$today}' AND (v2_sec.value_date IS NULL OR DATE(v2_sec.value_date) >= '{$today}')
            ) THEN 
                {$vacationDateSql}
            ELSE ''
        END)";
    }

    public static function secondaryStatusUrlSql($today)
    {
        $fields = self::getStatusFieldIds();
        
        $vacationCondition = "
            ((le_sec_url.ledger_id = 'annual-leave-ledger' AND v1_sec_url.field_id = {$fields['annF']} AND v2_sec_url.field_id = {$fields['annT']}) OR 
             (le_sec_url.ledger_id = 'emergency-leave-ledger' AND v1_sec_url.field_id = {$fields['emgF']} AND v2_sec_url.field_id = {$fields['emgT']}) OR 
             (le_sec_url.ledger_id = 'sick-leave-ledger' AND v1_sec_url.field_id = {$fields['sckF']} AND v2_sec_url.field_id = {$fields['sckT']}) OR 
             (le_sec_url.ledger_id = 'special-leave-ledger' AND v1_sec_url.field_id = {$fields['spcF']} AND v2_sec_url.field_id = {$fields['spcT']}))
        ";

        $hajjCondition = "
            EXISTS (
                SELECT 1 FROM ledger_entries le_hajj
                JOIN ledger_entry_values v1_hajj ON le_hajj.id = v1_hajj.entry_id
                JOIN ledger_entry_values v2_hajj ON le_hajj.id = v2_hajj.entry_id
                JOIN ledger_entry_values v_type_hajj ON le_hajj.id = v_type_hajj.entry_id
                WHERE le_hajj.person_id = personnel.id
                AND le_hajj.is_archived = false
                AND le_hajj.ledger_id = 'hajj-umrah-ledger'
                AND v1_hajj.field_id = {$fields['hajjF']} AND v2_hajj.field_id = {$fields['hajjT']}
                AND v_type_hajj.field_id = {$fields['hajjType']} AND v_type_hajj.value_string = 'hajj'
                AND DATE(v1_hajj.value_date) <= '{$today}' AND (v2_hajj.value_date IS NULL OR DATE(v2_hajj.value_date) >= '{$today}')
            )
        ";

        $omrahCondition = "
            EXISTS (
                SELECT 1 FROM ledger_entries le_omrah
                JOIN ledger_entry_values v1_omrah ON le_omrah.id = v1_omrah.entry_id
                JOIN ledger_entry_values v2_omrah ON le_omrah.id = v2_omrah.entry_id
                JOIN ledger_entry_values v_type_omrah ON le_omrah.id = v_type_omrah.entry_id
                WHERE le_omrah.person_id = personnel.id
                AND le_omrah.is_archived = false
                AND le_omrah.ledger_id = 'hajj-umrah-ledger'
                AND v1_omrah.field_id = {$fields['hajjF']} AND v2_omrah.field_id = {$fields['hajjT']}
                AND v_type_omrah.field_id = {$fields['hajjType']} AND v_type_omrah.value_string = 'omrah'
                AND DATE(v1_omrah.value_date) <= '{$today}' AND (v2_omrah.value_date IS NULL OR DATE(v2_omrah.value_date) >= '{$today}')
            )
        ";

        $restsUrl = route('rests.index');
        $absencesUrl = route('absences.index');
        $vacationsUrl = route('vacations.index');
        $missionsUrl = route('missions.index');

        return "(CASE 
            WHEN EXISTS (SELECT 1 FROM rests r_sec_url WHERE r_sec_url.personnel_id = personnel.id AND DATE(r_sec_url.from_date) <= '{$today}' AND (r_sec_url.to_date IS NULL OR DATE(r_sec_url.to_date) >= '{$today}')) THEN 
                CONCAT('{$restsUrl}', '?personnel_id=', personnel.id)
            WHEN EXISTS (SELECT 1 FROM absences a_sec_url WHERE a_sec_url.personnel_id = personnel.id AND DATE(a_sec_url.date) = '{$today}') THEN 
                CONCAT('{$absencesUrl}', '?personnel_id=', personnel.id)
            WHEN {$hajjCondition} THEN 
                CONCAT('{$missionsUrl}', '?tab=external&personnel_id=', personnel.id)
            WHEN EXISTS (
                SELECT 1 FROM ledger_entries le_sec_url 
                JOIN ledger_entry_values v1_sec_url ON le_sec_url.id = v1_sec_url.entry_id 
                JOIN ledger_entry_values v2_sec_url ON le_sec_url.id = v2_sec_url.entry_id 
                WHERE le_sec_url.person_id = personnel.id 
                AND le_sec_url.is_archived = false
                AND {$vacationCondition}
                AND DATE(v1_sec_url.value_date) <= '{$today}' AND (v2_sec_url.value_date IS NULL OR DATE(v2_sec_url.value_date) >= '{$today}')
            ) THEN 
                CONCAT('{$vacationsUrl}', '?personnel_id=', personnel.id)
            WHEN {$omrahCondition} THEN 
                CONCAT('{$vacationsUrl}', '?personnel_id=', personnel.id)
            ELSE NULL
        END)";
    }

    private static function getStatusFieldIds()
    {
        if (self::$statusFieldIds !== null) {
            return self::$statusFieldIds;
        }

        $f = fn($ledgerId, $key) => DB::table('ledger_fields')
            ->where('ledger_id', $ledgerId)
            ->where('key', $key)
            ->value('id') ?? 0;

        self::$statusFieldIds = [
            'absF' => $f('absent-personnel-ledger', 'absenceDate'),
            'absT' => $f('absent-personnel-ledger', 'returnDate'),
            'susF' => $f('suspended-personnel-ledger', 'hireDate'),
            'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
            'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
            'intDepF' => $f('internal-delegation-ledger', 'departureDate'),
            'intDepT' => $f('internal-delegation-ledger', 'returnDate'),
            'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
            'intDepTo' => $f('internal-delegation-ledger', 'delegationTo'),
            'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
            'extDepF' => $f('external-delegation-ledger', 'departureDate'),
            'extDepT' => $f('external-delegation-ledger', 'returnDate'),
            'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
            'extDepTo' => $f('external-delegation-ledger', 'delegationTo'),
            'forMinF' => $f('foreign-ministry-secondment-ledger', 'secondmentStartDate'),
            'forMinT' => $f('foreign-ministry-secondment-ledger', 'secondmentEndDate'),
            'annF' => $f('annual-leave-ledger', 'fromDate'),
            'annT' => $f('annual-leave-ledger', 'toDate'),
            'emgF' => $f('emergency-leave-ledger', 'fromDate'),
            'emgT' => $f('emergency-leave-ledger', 'toDate'),
            'sckF' => $f('sick-leave-ledger', 'fromDate'),
            'sckT' => $f('sick-leave-ledger', 'toDate'),
            'spcF' => $f('special-leave-ledger', 'durationFrom'),
            'spcT' => $f('special-leave-ledger', 'durationTo'),
            'hajjF' => $f('hajj-umrah-ledger', 'departureDate'),
            'hajjT' => $f('hajj-umrah-ledger', 'returnDate'),
            'hajjType' => $f('hajj-umrah-ledger', 'type'),
            'extTrF' => $f('external-departments-transfers-ledger', 'transferDate'),
            'extTrT' => $f('external-departments-transfers-ledger', 'returnDate'),
        ];

        return self::$statusFieldIds;
    }

    private static function resolveStatusColor($label)
    {
        $normLabel = \App\Helpers\ArabicHelper::normalize($label ?? '');

        return match (true) {
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('فرقة')) => 'violet',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('منقطع')) => 'red',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('غياب')) => 'amber',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('موقوف')) => 'fuchsia',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('جزاء اليوم')) => 'red',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('أجازة')) || 
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('دورية')) || 
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('طارئة')) || 
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مرضية')) || 
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('خاصة')) || 
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('حج وعمرة')) => 'orange',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('ندب')) || str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('إنتداب')) => 'blue',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية يومية')) => 'cyan',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية داخلية')) => 'teal',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية خارجية')) => 'teal',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية حفظ السلام')) => 'teal',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية')) => 'teal',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('حفظ سلام')) => 'teal',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('راحة')) => 'indigo',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('منقول')) => 'rose',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('في العمل')) => 'emerald',
            default => 'slate',
        };
    }

    private static function resolveStatusTargetUrl($label, $ledgerId)
    {
        if ($label === 'في العمل' || empty($ledgerId)) {
            return null;
        }

        if ($ledgerId === 'absence') {
            return route('absences.index');
        }

        if ($ledgerId === 'rest') {
            return route('rests.index') . '?tab=current';
        }

        if ($ledgerId === 'internal-mission-ledger') {
            return route('missions.index') . '?tab=internal';
        }

        if ($ledgerId === 'external-mission-ledger') {
            return route('missions.index') . '?tab=external';
        }

        if ($ledgerId === 'peacekeeping-mission-ledger') {
            return route('missions.index') . '?tab=peacekeeping';
        }

        if ($ledgerId === 'daily-mission-ledger') {
            return route('missions.index') . '?tab=daily';
        }

        if ($ledgerId === 'internal-delegation-ledger') {
            return route('secondments.index') . '?tab=internal-delegation-ledger';
        }

        if ($ledgerId === 'external-delegation-ledger') {
            return route('secondments.index') . '?tab=external-delegation-ledger';
        }

        if ($ledgerId === 'foreign-ministry-secondment-ledger') {
            return route('secondments.index') . '?tab=foreign-ministry-secondment-ledger';
        }

        if (str_contains((string) $ledgerId, 'leave-ledger') || 
            str_contains((string) $ledgerId, 'hajj-umrah-ledger') || 
            $label === 'أجازة' || 
            $label === 'دورية' || 
            $label === 'طارئة' || 
            $label === 'مرضية' || 
            $label === 'خاصة' || 
            $label === 'حج وعمرة') {
            return route('vacations.index');
        }

        if ($ledgerId === 'promotion-training-groups-ledger') {
            return route('ledgers.view', ['id' => 'promotion-training-groups-ledger']);
        }

        if ($ledgerId === 'team' || str_contains((string) $ledgerId, 'training') || str_contains((string) $ledgerId, 'teams') || str_contains((string) $label, 'فرقة')) {
            return route('teams.index') . '?tab=teams';
        }

        return route('ledgers.view', ['id' => $ledgerId]);
    }
    public static function getHigherPriorityStatusSql($today)
    {
        $fields = self::getStatusFieldIds();
        
        $activeTeamExistsSql = "
            EXISTS (
                SELECT 1 FROM team_personnel tp 
                JOIN teams t ON tp.team_id = t.id 
                WHERE tp.personnel_id = personnel.id 
                AND (
                    t.status = 'active'
                    OR (
                        DATE(COALESCE(tp.start_date, t.start_date)) <= '{$today}'
                        AND (COALESCE(tp.end_date, t.end_date) IS NULL OR DATE(COALESCE(tp.end_date, t.end_date)) >= '{$today}')
                    )
                )
            )
        ";
        
        $dailyMissionSql = "EXISTS (
            SELECT 1 FROM ledger_entries d_le 
            JOIN ledger_fields d_lf_from ON d_le.ledger_id = d_lf_from.ledger_id AND d_lf_from.`key` = 'travelDate'
            JOIN ledger_entry_values d_v_from ON d_le.id = d_v_from.entry_id AND d_lf_from.id = d_v_from.field_id
            WHERE d_le.person_id = personnel.id 
            AND d_le.is_archived = false
            AND d_le.ledger_id = 'daily-mission-ledger'
            AND (DATE(d_v_from.value_date) = '{$today}' OR d_v_from.value_string LIKE '{$today}%')
            AND NOT EXISTS (
                SELECT 1 FROM ledger_entry_values d_v_res 
                JOIN ledger_fields d_lf_res ON d_le.ledger_id = d_lf_res.ledger_id AND d_lf_res.`key` IN ('result')
                WHERE d_v_res.entry_id = d_le.id AND d_v_res.field_id = d_lf_res.id AND d_v_res.value_string IS NOT NULL AND d_v_res.value_string != ''
            )
        )";
        
        $missionSql = "EXISTS (
            SELECT 1 FROM ledger_entries m_le 
            JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
            JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
            LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
            LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
            WHERE m_le.person_id = personnel.id 
            AND m_le.is_archived = false
            AND (m_le.ledger_id LIKE '%mission%' AND m_le.ledger_id != 'daily-mission-ledger')
            AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND DATE(m_v_from.value_string) <= '{$today}'))
            AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
            AND NOT EXISTS (
                SELECT 1 FROM ledger_entry_values m_v_res 
                JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
            )
        )";
        
        $internalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['intDepT']} OR v2.field_id = {$fields['intDegT']}) AND DATE(v2.value_date) < '{$today}'))";
        $externalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['extDepT']} OR v2.field_id = {$fields['extDegT']}) AND DATE(v2.value_date) < '{$today}'))";
        $foreignMinistrySql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}'))";
        $absentSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}'))";
        $suspendedSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) <= '{$today}'))";
        $hospitalSql = "EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}'))";
        
        return "({$activeTeamExistsSql} OR {$dailyMissionSql} OR {$missionSql} OR {$internalDelegationSql} OR {$externalDelegationSql} OR {$foreignMinistrySql} OR {$absentSql} OR {$suspendedSql} OR {$hospitalSql})";
    }

    public static function getAwayFromWorkSql($today)
    {
        $higherPrioritySql = self::getHigherPriorityStatusSql($today);
        $fields = self::getStatusFieldIds();
        
        $vacationSql = "EXISTS (
            SELECT 1 FROM ledger_entries le 
            JOIN ledger_entry_values v1 ON le.id = v1.entry_id 
            JOIN ledger_entry_values v2 ON le.id = v2.entry_id 
            WHERE le.person_id = personnel.id 
            AND le.is_archived = false 
            AND le.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger') 
            AND v1.field_id IN ({$fields['annF']}, {$fields['emgF']}, {$fields['sckF']}, {$fields['spcF']}, {$fields['hajjF']}) 
            AND v2.field_id IN ({$fields['annT']}, {$fields['emgT']}, {$fields['sckT']}, {$fields['spcT']}, {$fields['hajjT']}) 
            AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')
        )";
        
        $absenceSql = "EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}')";
        $restSql = "EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}'))";
        
        return "({$higherPrioritySql} OR {$vacationSql} OR {$absenceSql} OR {$restSql})";
    }

    public static function isVacationLedger($ledgerId)
    {
        return in_array($ledgerId, [
            'annual-leave-ledger',
            'emergency-leave-ledger',
            'sick-leave-ledger',
            'special-leave-ledger',
            'hajj-umrah-ledger'
        ]);
    }

    /**
     * Check if a date range overlaps with another date range.
     */
    public static function checkOverlap($startA, $endA, $startB, $endB)
    {
        return ($startA <= $endB) && ($endA >= $startB);
    }

    /**
     * Get start and end dates from a ledger entry.
     */
    private static function getLedgerEntryDates($entry)
    {
        $keys = [];
        switch ($entry->ledger_id) {
            case 'annual-leave-ledger':
            case 'sick-leave-ledger':
            case 'emergency-leave-ledger':
                $keys = ['from' => 'fromDate', 'to' => 'toDate'];
                break;
            case 'special-leave-ledger':
                $keys = ['from' => 'durationFrom', 'to' => 'durationTo'];
                break;
            case 'hajj-umrah-ledger':
                $keys = ['from' => 'departureDate', 'to' => 'returnDate'];
                break;
            case 'internal-mission-ledger':
            case 'external-mission-ledger':
            case 'peacekeeping-mission-ledger':
                $keys = ['from' => ['travelDate', 'departureDate'], 'to' => 'returnDate'];
                break;
            case 'daily-mission-ledger':
                $keys = ['from' => 'travelDate', 'to' => null];
                break;
            case 'internal-delegation-ledger':
            case 'external-delegation-ledger':
                $keys = ['from' => ['delegationFrom', 'departureDate'], 'to' => ['returnDate', 'delegationTo']];
                break;
            case 'foreign-ministry-secondment-ledger':
                $keys = ['from' => 'secondmentStartDate', 'to' => 'secondmentEndDate'];
                break;
            case 'absent-personnel-ledger':
                $keys = ['from' => 'absenceDate', 'to' => 'returnDate'];
                break;
            case 'suspended-personnel-ledger':
                $keys = ['from' => 'hireDate', 'to' => 'returnToWorkDate'];
                break;
        }

        if (empty($keys)) {
            return [null, null];
        }

        $startDate = null;
        $endDate = null;

        $fromKeys = (array) $keys['from'];
        $toKeys = isset($keys['to']) ? (array) $keys['to'] : [];

        foreach ($entry->values as $val) {
            if ($val->field) {
                if (in_array($val->field->key, $fromKeys, true)) {
                    $startDate = $val->value_date ? $val->value_date->format('Y-m-d') : $val->value_string;
                }
                if (!empty($toKeys) && in_array($val->field->key, $toKeys, true)) {
                    $endDate = $val->value_date ? $val->value_date->format('Y-m-d') : $val->value_string;
                }
            }
        }

        // Clean dates
        if ($startDate) {
            $startDate = substr($startDate, 0, 10);
        }
        if ($endDate) {
            $endDate = substr($endDate, 0, 10);
        } else {
            $endDate = $startDate; // Treat as single day if no end date
        }

        return [$startDate, $endDate];
    }

    /**
     * Validate vacation conflict with all date-bound records (except delegations/secondments).
     */
    public static function validateVacationConflict($personnelId, $fromDate, $toDate, $ignoreEntryId = null)
    {
        if (!$fromDate || !$toDate) {
            return null; // Can't validate without dates
        }

        $newStart = Carbon::parse($fromDate)->format('Y-m-d');
        $newEnd = Carbon::parse($toDate)->format('Y-m-d');

        // 1. Check against other Vacations & Missions & Suspensions & Absent Ledgers (excluding delegations/secondments)
        $targetLedgers = [
            'annual-leave-ledger',
            'sick-leave-ledger',
            'emergency-leave-ledger',
            'special-leave-ledger',
            'hajj-umrah-ledger',
            'internal-mission-ledger',
            'external-mission-ledger',
            'peacekeeping-mission-ledger',
            'daily-mission-ledger',
            'absent-personnel-ledger',
            'suspended-personnel-ledger',
        ];

        $entries = \App\Models\LedgerEntry::whereIn('ledger_id', $targetLedgers)
            ->where('person_id', $personnelId)
            ->where('is_archived', false)
            ->when($ignoreEntryId, function ($q) use ($ignoreEntryId) {
                $q->where('id', '!=', $ignoreEntryId);
            })
            ->with(['values.field'])
            ->get();

        foreach ($entries as $entry) {
            // Bypass conflict with missions when registering a vacation
            if (str_contains($entry->ledger_id, 'mission')) {
                continue;
            }

            list($tStart, $tEnd) = self::getLedgerEntryDates($entry);
            if ($tStart && $tEnd) {
                if (self::checkOverlap($newStart, $newEnd, $tStart, $tEnd)) {
                    $label = match ($entry->ledger_id) {
                        'annual-leave-ledger' => 'أجازة دورية',
                        'sick-leave-ledger' => 'أجازة مرضية',
                        'emergency-leave-ledger' => 'أجازة طارئة',
                        'special-leave-ledger' => 'أجازة خاصة',
                        'hajj-umrah-ledger' => 'أجازة حج وعمرة',
                        'internal-mission-ledger' => 'مأمورية داخلية',
                        'external-mission-ledger' => 'مأمورية خارجية',
                        'peacekeeping-mission-ledger' => 'مأمورية حفظ السلام',
                        'daily-mission-ledger' => 'مأمورية يومية',
                        'absent-personnel-ledger' => 'حالة انقطاع',
                        'suspended-personnel-ledger' => 'حالة إيقاف عن العمل',
                        default => 'حالة نشطة أخرى'
                    };
                    return response()->json([
                        'success' => false,
                        'message' => "عفواً، لا يمكن تسجيل الأجازة لوجود ($label) سارية بالفعل خلال هذه الفترة !"
                    ], 422);
                }
            }
        }

        // 2. Check against Rests (راحة)
        $rests = DB::table('rests')
            ->where('personnel_id', $personnelId)
            ->get();

        foreach ($rests as $r) {
            $rStart = Carbon::parse($r->from_date)->format('Y-m-d');
            $rEnd = $r->to_date ? Carbon::parse($r->to_date)->format('Y-m-d') : $rStart;

            if (self::checkOverlap($newStart, $newEnd, $rStart, $rEnd)) {
                return response()->json([
                    'success' => false,
                    'message' => "عفواً، لا يمكن تسجيل الأجازة لأن الفرد لديه (راحة) سارية بالفعل خلال هذه الفترة !"
                ], 422);
            }
        }

        // 3. Check against Absences (غياب)
        $absences = DB::table('absences')
            ->where('personnel_id', $personnelId)
            ->get();

        foreach ($absences as $abs) {
            $absDate = Carbon::parse($abs->date)->format('Y-m-d');
            if (self::checkOverlap($newStart, $newEnd, $absDate, $absDate)) {
                return response()->json([
                    'success' => false,
                    'message' => "عفواً، لا يمكن تسجيل الأجازة لوجود (غياب) مسجل للفرد خلال هذه الفترة !"
                ], 422);
            }
        }

        // 4. Check against Hospitals (مستشفى)
        $hospitals = DB::table('hospitals')
            ->where('personnel_id', $personnelId)
            ->get();

        foreach ($hospitals as $hosp) {
            $hStart = Carbon::parse($hosp->start_date)->format('Y-m-d');
            $hEnd = $hosp->end_date ? Carbon::parse($hosp->end_date)->format('Y-m-d') : '9999-12-31';

            if (self::checkOverlap($newStart, $newEnd, $hStart, $hEnd)) {
                return response()->json([
                    'success' => false,
                    'message' => "عفواً، لا يمكن تسجيل الأجازة لتواجد الفرد في (مستشفى) خلال هذه الفترة !"
                ], 422);
            }
        }

        // 5. Check against active Teams (فرقة) - Bypassed for vacations as per user's request

        return null;
    }
}

