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
        'ندب خارجي'
    ];

    /**
     * Validate that a personnel is in a work-compatible status before adding records.
     * Returns null if valid, or a JSON response (422) if not.
     */
    public static function validateWorkStatus($personnelId, $targetDate = null, $ledgerId = null, $ignoreRestId = null)
    {
        // Exception: External Transfer can be recorded regardless of current status
        if ($ledgerId === 'external-departments-transfers-ledger' || $ledgerId === 'external_departments_transfers_ledger') {
            return null;
        }

        $status = self::getCurrentStatus($personnelId, $targetDate, $ignoreRestId);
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
    public static function validateMultipleWorkStatus(array $personnelIds, $targetDate = null, $ledgerId = null, $ignoreRestId = null)
    {
        // Exception: External Transfer can be recorded regardless of current status
        if ($ledgerId === 'external-departments-transfers-ledger' || $ledgerId === 'external_departments_transfers_ledger') {
            return null;
        }

        $invalidMembers = [];
        foreach ($personnelIds as $pid) {
            $status = self::getCurrentStatus($pid, $targetDate, $ignoreRestId);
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
    public static function getCurrentStatus($personnelId, $targetDate = null, $ignoreRestId = null)
    {
        $today = $targetDate ? Carbon::parse($targetDate)->format('Y-m-d') : Carbon::today()->format('Y-m-d');
        $fields = self::getStatusFieldIds();

        $activeTeamExistsSql = "EXISTS (SELECT 1 FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active')";
        $activeTeamEndDateSql = "(SELECT t.end_date FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active' LIMIT 1)";
        $secondaryStatusSql = self::secondaryStatusSql($today, false);

        $absentSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND v1.value_date <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND v2.value_date <= '{$today}'))";
        $suspendedSql = "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND v1.value_date <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND v2.value_date <= '{$today}'))";
        $penaltyTodaySql = "EXISTS (SELECT 1 FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND v.value_date = '{$today}')";
        $internalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['intDepT']} AND v2.value_date <= '{$today}'))";
        $externalDelegationSql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['extDepT']} AND v2.value_date <= '{$today}'))";
        $foreignMinistrySql = "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']}) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND v2.value_date <= '{$today}'))";
        $absenceSql = "EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND absences.date = '{$today}')";
        $vacationSql = "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND ((le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']}) OR (le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']})) AND v1.value_date <= '{$today}' AND (v2.value_date IS NULL OR v2.value_date > '{$today}'))";
        $trainingSql = "EXISTS (SELECT 1 FROM ledger_entries le INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le.person_id = personnel.id AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%') AND v_from.value_date <= '{$today}' AND ((v_to.value_date IS NULL AND le.ledger_id NOT LIKE '%teams%') OR v_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != ''))";
        $missionSql = "EXISTS (SELECT 1 FROM ledger_entries m_le JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id WHERE m_le.person_id = personnel.id AND (m_le.ledger_id LIKE '%mission%') AND m_v_from.value_date <= '{$today}' AND (m_v_to.value_date IS NULL OR m_v_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v_res JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result') WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''))";
        
        $restIgnoreSql = $ignoreRestId ? " AND rests.id != {$ignoreRestId}" : "";
        $restSql = "EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND rests.from_date <= '{$today}' AND (rests.to_date IS NULL OR rests.to_date >= '{$today}'){$restIgnoreSql})";
        $transferredSql = "EXISTS (SELECT 1 FROM ledger_entries WHERE person_id = personnel.id AND ledger_id = 'external-departments-transfers-ledger' AND is_archived = false)";
        $transferDateValueSql = "(SELECT DATE_FORMAT(v.value_date, '%Y/%m/%d') FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-departments-transfers-ledger' AND v.field_id = {$fields['extTrF']} AND le.is_archived = false LIMIT 1)";

        $trainingLabelSql = "(SELECT ld.name FROM ledger_entries le2 JOIN ledger_definitions ld ON le2.ledger_id = ld.id INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND v_from.value_date <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR v_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";
        $trainingLedgerSql = "(SELECT le2.ledger_id FROM ledger_entries le2 INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND v_from.value_date <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR v_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";
        $trainingUntilSql = "(SELECT v_to.value_date FROM ledger_entries le2 INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom')) LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo')) WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') AND v_from.value_date <= '{$today}' AND ((v_to.value_date IS NULL AND le2.ledger_id NOT LIKE '%teams%') OR v_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '') LIMIT 1)";

        $missionLabelSql = "(SELECT CASE WHEN m_le2.ledger_id IN ('internal-mission-ledger', 'external-mission-ledger', 'peacekeeping-mission-ledger') THEN CONCAT('مأمورية', {$secondaryStatusSql}) WHEN m_le2.ledger_id = 'daily-mission-ledger' THEN CONCAT('مأمورية يومية', {$secondaryStatusSql}) ELSE CONCAT('مأمورية', {$secondaryStatusSql}) END FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND (m_le2.ledger_id LIKE '%mission%') AND m_v2_from.value_date <= '{$today}' AND (m_v2_to.value_date IS NULL OR m_v2_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $missionLedgerSql = "(SELECT m_le2.ledger_id FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND (m_le2.ledger_id LIKE '%mission%') AND m_v2_from.value_date <= '{$today}' AND (m_v2_to.value_date IS NULL OR m_v2_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $missionUntilSql = "(SELECT m_v2_to.value_date FROM ledger_entries m_le2 JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id WHERE m_le2.person_id = personnel.id AND (m_le2.ledger_id LIKE '%mission%') AND m_v2_from.value_date <= '{$today}' AND (m_v2_to.value_date IS NULL OR m_v2_to.value_date > '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v2_res JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result') WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != '') LIMIT 1)";
        $penaltyLedgerSql = "(SELECT le.ledger_id FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND v.value_date = '{$today}' LIMIT 1)";

        $absentUntilSql = "(SELECT v2.value_date FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['absT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND v1.value_date <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['absT']} AND v3.value_date <= '{$today}') LIMIT 1)";
        $suspendedUntilSql = "(SELECT v2.value_date FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['susT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND v1.value_date <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['susT']} AND v3.value_date <= '{$today}') LIMIT 1)";
        $internalDelegationUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['intDepT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['intDepT']} AND v3.value_date <= '{$today}') LIMIT 1)";
        $externalDelegationUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['extDepT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']})) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['extDepT']} AND v3.value_date <= '{$today}') LIMIT 1)";
        $foreignMinistryUntilSql = "(SELECT v2.value_date FROM ledger_entries le LEFT JOIN ledger_entry_values v2 ON v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (NOT EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']}) OR EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND v1.value_date <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v3 WHERE v3.entry_id = le.id AND v3.field_id = {$fields['forMinT']} AND v3.value_date <= '{$today}') LIMIT 1)";
        $vacationUntilSql = "(SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND v1b.value_date <= '{$today}' AND (v2b.value_date IS NULL OR v2b.value_date > '{$today}') LIMIT 1)";
        $restUntilSql = "(SELECT r.to_date FROM rests r WHERE r.personnel_id = personnel.id AND r.from_date <= '{$today}' AND (r.to_date IS NULL OR r.to_date >= '{$today}') ORDER BY r.to_date DESC LIMIT 1)";

        $statusLabelSql = "
            CASE
                WHEN {$transferredSql} THEN CONCAT('منقول خارجياً من تاريخ ', {$transferDateValueSql})
                WHEN {$activeTeamExistsSql} THEN 'فرقة'
                WHEN {$absentSql} THEN 'منقطع'
                WHEN {$suspendedSql} THEN 'موقوف'
                WHEN {$penaltyTodaySql} THEN 'جزاء اليوم'
                WHEN {$internalDelegationSql} THEN CONCAT('ندب داخلي', {$secondaryStatusSql})
                WHEN {$externalDelegationSql} THEN CONCAT('ندب خارجي', {$secondaryStatusSql})
                WHEN {$foreignMinistrySql} THEN CONCAT('ندب وزارة الخارجية', {$secondaryStatusSql})
                WHEN {$absenceSql} THEN 'غياب'
                WHEN {$vacationSql} THEN (SELECT CASE WHEN le2.ledger_id = 'hajj-umrah-ledger' THEN 'حج وعمرة' ELSE 'أجازة' END FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND v1b.value_date <= '{$today}' AND (v2b.value_date IS NULL OR v2b.value_date > '{$today}') LIMIT 1)
                WHEN {$trainingSql} THEN {$trainingLabelSql}
                WHEN {$missionSql} THEN {$missionLabelSql}
                WHEN {$restSql} THEN 'راحة'
                ELSE 'في العمل'
            END
        ";

        $statusLedgerSql = "
            CASE
                WHEN {$transferredSql} THEN 'external-departments-transfers-ledger'
                WHEN {$activeTeamExistsSql} THEN 'team'
                WHEN {$absentSql} THEN 'absent-personnel-ledger'
                WHEN {$suspendedSql} THEN 'suspended-personnel-ledger'
                WHEN {$penaltyTodaySql} THEN {$penaltyLedgerSql}
                WHEN {$internalDelegationSql} THEN 'internal-delegation-ledger'
                WHEN {$externalDelegationSql} THEN 'external-delegation-ledger'
                WHEN {$foreignMinistrySql} THEN 'foreign-ministry-secondment-ledger'
                WHEN {$absenceSql} THEN 'absence'
                WHEN {$vacationSql} THEN (SELECT le2.ledger_id FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND v1b.value_date <= '{$today}' AND (v2b.value_date IS NULL OR v2b.value_date > '{$today}') LIMIT 1)
                WHEN {$trainingSql} THEN {$trainingLedgerSql}
                WHEN {$missionSql} THEN {$missionLedgerSql}
                WHEN {$restSql} THEN 'rest'
                ELSE NULL
            END
        ";

        $statusUntilSql = "
            CASE
                WHEN {$transferredSql} THEN NULL
                WHEN {$activeTeamExistsSql} THEN {$activeTeamEndDateSql}
                WHEN {$absentSql} THEN {$absentUntilSql}
                WHEN {$suspendedSql} THEN {$suspendedUntilSql}
                WHEN {$internalDelegationSql} THEN {$internalDelegationUntilSql}
                WHEN {$externalDelegationSql} THEN {$externalDelegationUntilSql}
                WHEN {$foreignMinistrySql} THEN {$foreignMinistryUntilSql}
                WHEN {$vacationSql} THEN {$vacationUntilSql}
                WHEN {$trainingSql} THEN {$trainingUntilSql}
                WHEN {$missionSql} THEN {$missionUntilSql}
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
        $restDateSql = $includeDates ? "CONCAT(' - راحة', (SELECT IF(to_date IS NOT NULL, CONCAT(' حتى ', DATE_FORMAT(to_date, '%Y/%m/%d')), '') FROM rests r_sec2 WHERE r_sec2.personnel_id = personnel.id AND r_sec2.from_date <= '{$today}' AND (r_sec2.to_date IS NULL OR r_sec2.to_date >= '{$today}') ORDER BY to_date DESC LIMIT 1))" : "' - راحة'";
        
        $vacationDateSql = $includeDates ? "
                CONCAT(' - أجازة', (
                    SELECT IF(v2b_sec.value_date IS NOT NULL, CONCAT(' حتى ', DATE_FORMAT(v2b_sec.value_date, '%Y/%m/%d')), '') FROM ledger_entries le2b_sec 
                    JOIN ledger_entry_values v1b_sec ON le2b_sec.id = v1b_sec.entry_id 
                    JOIN ledger_entry_values v2b_sec ON le2b_sec.id = v2b_sec.entry_id 
                    WHERE le2b_sec.person_id = personnel.id 
                    AND le2b_sec.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger')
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
                AND le_sec.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger', 'hajj-umrah-ledger')
                AND v1_sec.value_date <= '{$today}' AND (v2_sec.value_date IS NULL OR v2_sec.value_date > '{$today}')
            ) THEN 
                {$vacationDateSql}
            ELSE ''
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
            'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
            'extDepF' => $f('external-delegation-ledger', 'departureDate'),
            'extDepT' => $f('external-delegation-ledger', 'returnDate'),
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
            'extTrF' => $f('external-departments-transfers-ledger', 'transferDate'),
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
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('أجازة')) || str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('حج وعمرة')) => 'orange',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('ندب')) || str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('إنتداب')) => 'blue',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية يومية')) => 'cyan',
            str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية')) => 'teal',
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

        if (str_contains((string) $ledgerId, 'leave-ledger') || str_contains((string) $ledgerId, 'hajj-umrah-ledger') || $label === 'أجازة' || $label === 'حج وعمرة') {
            return route('vacations.index');
        }

        if ($ledgerId === 'team' || str_contains((string) $ledgerId, 'training') || str_contains((string) $ledgerId, 'teams') || str_contains((string) $label, 'فرقة')) {
            return route('teams.index') . '?tab=teams';
        }

        return route('ledgers.view', ['id' => $ledgerId]);
    }
}
