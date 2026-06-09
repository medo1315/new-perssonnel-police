<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePersonnelRequest;
use App\Models\Department;
use App\Models\Governate;
use App\Models\Personnel;
use App\Models\PersonnelRecord;
use App\Models\Rank;
use App\Models\SubDepartment;
use App\Models\LedgerEntry;
use App\Events\PersonnelCreated;
use App\Events\PersonnelUpdated;
use App\Events\PersonnelDeleted;
use App\Models\PersonnelRecordAttachment;
use App\Services\AttachmentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Yajra\DataTables\Facades\DataTables;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class PersonController extends Controller
{
    public function index()
    {
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $ranks = Rank::all();
        $departments = Department::all();
        $subdepartments = SubDepartment::with('parent')->get();
        $governates = Governate::all();

        $personnelQuery = Personnel::query();
        if ($defaultDeptId) {
            $personnelQuery->where('department_id', $defaultDeptId);
        }
        $personnel_count = $personnelQuery->doesntHaveExternalTransfers()->count();

        return Inertia::render('dashboard/persons/all', [
            'ranks' => $ranks,
            'departments' => $departments,
            'subdepartments' => $subdepartments,
            'governates' => $governates,
            'personnel_count' => $personnel_count,
            'default_department' => $defaultDept ? ['id' => $defaultDept->id, 'name' => $defaultDept->name] : null,
            'print_settings' => $defaultDept,
        ]);
    }

    public function all(Request $request)
    {
        $today = Carbon::today()->format('Y-m-d');

        // 1. Prefetch all relevant Field IDs to ensure SQL is hyper-fast and accurate
        $f = function ($l, $k) {
            return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0; };

        $fields = [
            'absF' => $f('absent-personnel-ledger', 'absenceDate'),
            'absT' => $f('absent-personnel-ledger', 'returnDate'),
            'susF' => $f('suspended-personnel-ledger', 'hireDate'),
            'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
            'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
            'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
            'intDepF' => $f('internal-delegation-ledger', 'departureDate'),
            'intDepT' => $f('internal-delegation-ledger', 'returnDate'),
            'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
            'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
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
            'banMed' => $f('weapons-ban-medical-ledger', 'liftDate'),
            'banCrim' => $f('weapons-ban-criminal-ledger', 'liftDate'),
            'banPol' => $f('weapons-ban-political-ledger', 'liftDate'),
            'peaceF' => $f('peacekeeping-mission-ledger', 'travelDate'),
            'peaceT' => $f('peacekeeping-mission-ledger', 'returnDate'),
            'hajjF' => $f('hajj-umrah-ledger', 'departureDate'),
            'hajjT' => $f('hajj-umrah-ledger', 'returnDate'),
        ];

        // SQL Fragment for active team check (highest priority)
        $activeTeamExistsSql = "EXISTS (SELECT 1 FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active')";
        // $activeTeamTypeSql = "(SELECT t.type FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active' LIMIT 1)";
        $activeTeamEndDateSql = "(SELECT t.end_date FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active' LIMIT 1)";
        $secondaryStatusSql = \App\Helpers\PersonnelHelper::secondaryStatusSql($today);
        $secondaryStatusNoDateSql = \App\Helpers\PersonnelHelper::secondaryStatusSql($today, false);


        // SQL Fragment for Status Label
        // SQL Fragment for Status Label
        $statusLabelSql = "
            CASE 
                WHEN {$activeTeamExistsSql} THEN CONCAT('فرقة', {$secondaryStatusSql})
                WHEN EXISTS (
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
                ) THEN CONCAT('مأمورية يومية', {$secondaryStatusSql})
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries m_le 
                    JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                    LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                    WHERE m_le.person_id = personnel.id 
                    AND m_le.is_archived = false
                    AND (m_le.ledger_id LIKE '%mission%' AND m_le.ledger_id != 'daily-mission-ledger')
                    AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59'))
                    AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v_res 
                        JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                        WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
                    )
                ) THEN (
                    SELECT 
                        CASE 
                            WHEN m_le2.ledger_id = 'internal-mission-ledger' THEN CONCAT('مأمورية داخلية', {$secondaryStatusSql})
                            WHEN m_le2.ledger_id = 'external-mission-ledger' THEN CONCAT('مأمورية خارجية', {$secondaryStatusSql})
                            WHEN m_le2.ledger_id = 'peacekeeping-mission-ledger' THEN CONCAT('مأمورية حفظ السلام', {$secondaryStatusSql})
                            WHEN m_le2.ledger_id = 'daily-mission-ledger' THEN CONCAT('مأمورية يومية', {$secondaryStatusSql})
                            ELSE CONCAT('مأمورية', {$secondaryStatusSql})
                        END
                    FROM ledger_entries m_le2
                    JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id
                    LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id
                    WHERE m_le2.person_id = personnel.id 
                    AND m_le2.is_archived = false
                    AND (m_le2.ledger_id LIKE '%mission%')
                    AND DATE(m_v2_from.value_date) <= '{$today}'
                    AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v2_res 
                        JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result')
                        WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != ''
                    )
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['intDepT']} OR v2.field_id = {$fields['intDegT']}) AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب داخلي', {$secondaryStatusSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['extDepT']} OR v2.field_id = {$fields['extDegT']}) AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب خارجي', {$secondaryStatusSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب وزارة الخارجية', {$secondaryStatusSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}')) THEN 'منقطع'
                WHEN EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}')) THEN 'مستشفى'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND DATE(v.value_date) = '{$today}') THEN 'جزاء اليوم'
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le.person_id = personnel.id 
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                ) THEN CONCAT((
                    SELECT ld.name FROM ledger_entries le2
                    JOIN ledger_definitions ld ON le2.ledger_id = ld.id
                    INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le2.person_id = personnel.id 
                    AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                    LIMIT 1
                ), {$secondaryStatusSql})
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    JOIN ledger_entry_values v1 ON le.id = v1.entry_id 
                    JOIN ledger_entry_values v2 ON le.id = v2.entry_id 
                    WHERE le.person_id = personnel.id 
                    AND le.is_archived = false
                    AND (
                        (le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR
                        (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR
                        (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR
                        (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']}) OR
                        (le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']})
                    )
                    AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')
                ) THEN (
                    SELECT 
                        CASE 
                            WHEN le3.ledger_id = 'annual-leave-ledger' THEN 'أجازة دورية'
                            WHEN le3.ledger_id = 'emergency-leave-ledger' THEN 'أجازة طارئة'
                            WHEN le3.ledger_id = 'sick-leave-ledger' THEN 'أجازة مرضية'
                            WHEN le3.ledger_id = 'special-leave-ledger' THEN 'أجازة خاصة'
                            WHEN le3.ledger_id = 'hajj-umrah-ledger' THEN 'أجازة حج وعمرة'
                            ELSE 'أجازة'
                        END
                    FROM ledger_entries le3
                    JOIN ledger_entry_values v1c ON le3.id = v1c.entry_id 
                    JOIN ledger_entry_values v2c ON le3.id = v2c.entry_id 
                    WHERE le3.person_id = personnel.id 
                    AND le3.is_archived = false
                    AND (
                        (le3.ledger_id = 'annual-leave-ledger' AND v1c.field_id = {$fields['annF']} AND v2c.field_id = {$fields['annT']}) OR
                        (le3.ledger_id = 'emergency-leave-ledger' AND v1c.field_id = {$fields['emgF']} AND v2c.field_id = {$fields['emgT']}) OR
                        (le3.ledger_id = 'sick-leave-ledger' AND v1c.field_id = {$fields['sckF']} AND v2c.field_id = {$fields['sckT']}) OR
                        (le3.ledger_id = 'special-leave-ledger' AND v1c.field_id = {$fields['spcF']} AND v2c.field_id = {$fields['spcT']}) OR
                        (le3.ledger_id = 'hajj-umrah-ledger' AND v1c.field_id = {$fields['hajjF']} AND v2c.field_id = {$fields['hajjT']})
                    )
                    AND DATE(v1c.value_date) <= '{$today}' AND (v2c.value_date IS NULL OR DATE(v2c.value_date) >= '{$today}')
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}') THEN 'غياب'
                WHEN EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}')) THEN 'راحة'
                ELSE 'في العمل'
            END
        ";

        $statusLabelNoDateSql = "
            CASE 
                WHEN {$activeTeamExistsSql} THEN CONCAT('فرقة', {$secondaryStatusNoDateSql})
                WHEN EXISTS (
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
                ) THEN CONCAT('مأمورية يومية', {$secondaryStatusNoDateSql})
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries m_le 
                    JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                    LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                    WHERE m_le.person_id = personnel.id 
                    AND m_le.is_archived = false
                    AND (m_le.ledger_id LIKE '%mission%' AND m_le.ledger_id != 'daily-mission-ledger')
                    AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59'))
                    AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v_res 
                        JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                        WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
                    )
                ) THEN (
                    SELECT 
                        CASE 
                            WHEN m_le2.ledger_id = 'internal-mission-ledger' THEN CONCAT('مأمورية داخلية', {$secondaryStatusNoDateSql})
                            WHEN m_le2.ledger_id = 'external-mission-ledger' THEN CONCAT('مأمورية خارجية', {$secondaryStatusNoDateSql})
                            WHEN m_le2.ledger_id = 'peacekeeping-mission-ledger' THEN CONCAT('مأمورية حفظ السلام', {$secondaryStatusNoDateSql})
                            WHEN m_le2.ledger_id = 'daily-mission-ledger' THEN CONCAT('مأمورية يومية', {$secondaryStatusNoDateSql})
                            ELSE CONCAT('مأمورية', {$secondaryStatusNoDateSql})
                        END
                    FROM ledger_entries m_le2
                    JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id
                    LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id
                    WHERE m_le2.person_id = personnel.id 
                    AND m_le2.is_archived = false
                    AND (m_le2.ledger_id LIKE '%mission%')
                    AND DATE(m_v2_from.value_date) <= '{$today}'
                    AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v2_res 
                        JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result')
                        WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != ''
                    )
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['intDepT']} OR v2.field_id = {$fields['intDegT']}) AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب داخلي', {$secondaryStatusNoDateSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['extDepT']} OR v2.field_id = {$fields['extDegT']}) AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب خارجي', {$secondaryStatusNoDateSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}')) THEN CONCAT('ندب وزارة الخارجية', {$secondaryStatusNoDateSql})
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le.person_id = personnel.id 
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                ) THEN CONCAT((
                    SELECT ld.name FROM ledger_entries le2
                    JOIN ledger_definitions ld ON le2.ledger_id = ld.id
                    INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le2.person_id = personnel.id 
                    AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                    LIMIT 1
                ), {$secondaryStatusNoDateSql})
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}')) THEN 'منقطع'
                WHEN EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}')) THEN 'مستشفى'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND DATE(v.value_date) = '{$today}') THEN 'جزاء اليوم'
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    JOIN ledger_entry_values v1 ON le.id = v1.entry_id 
                    JOIN ledger_entry_values v2 ON le.id = v2.entry_id 
                    WHERE le.person_id = personnel.id 
                    AND le.is_archived = false
                    AND (
                        (le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR
                        (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR
                        (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR
                        (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']}) OR
                        (le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']})
                    )
                    AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')
                ) THEN (
                    SELECT 
                        CASE 
                            WHEN le3.ledger_id = 'annual-leave-ledger' THEN 'أجازة دورية'
                            WHEN le3.ledger_id = 'emergency-leave-ledger' THEN 'أجازة طارئة'
                            WHEN le3.ledger_id = 'sick-leave-ledger' THEN 'أجازة مرضية'
                            WHEN le3.ledger_id = 'special-leave-ledger' THEN 'أجازة خاصة'
                            WHEN le3.ledger_id = 'hajj-umrah-ledger' THEN 'أجازة حج وعمرة'
                            ELSE 'أجازة'
                        END
                    FROM ledger_entries le3
                    JOIN ledger_entry_values v1c ON le3.id = v1c.entry_id 
                    JOIN ledger_entry_values v2c ON le3.id = v2c.entry_id 
                    WHERE le3.person_id = personnel.id 
                    AND le3.is_archived = false
                    AND (
                        (le3.ledger_id = 'annual-leave-ledger' AND v1c.field_id = {$fields['annF']} AND v2c.field_id = {$fields['annT']}) OR
                        (le3.ledger_id = 'emergency-leave-ledger' AND v1c.field_id = {$fields['emgF']} AND v2c.field_id = {$fields['emgT']}) OR
                        (le3.ledger_id = 'sick-leave-ledger' AND v1c.field_id = {$fields['sckF']} AND v2c.field_id = {$fields['sckT']}) OR
                        (le3.ledger_id = 'special-leave-ledger' AND v1c.field_id = {$fields['spcF']} AND v2c.field_id = {$fields['spcT']}) OR
                        (le3.ledger_id = 'hajj-umrah-ledger' AND v1c.field_id = {$fields['hajjF']} AND v2c.field_id = {$fields['hajjT']})
                    )
                    AND DATE(v1c.value_date) <= '{$today}' AND (v2c.value_date IS NULL OR DATE(v2c.value_date) >= '{$today}')
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}') THEN 'غياب'
                WHEN EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}')) THEN 'راحة'
                ELSE 'في العمل'
            END
        ";

        // SQL Fragment for Ledger ID
        $statusLedgerSql = "
            CASE 
                WHEN {$activeTeamExistsSql} THEN 'team'
                WHEN EXISTS (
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
                ) THEN 'daily-mission-ledger'
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries m_le 
                    JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                    LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                    WHERE m_le.person_id = personnel.id 
                    AND (m_le.ledger_id LIKE '%mission%' AND m_le.ledger_id != 'daily-mission-ledger')
                    AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59'))
                    AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v_res 
                        JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                        WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
                    )
                ) THEN (
                    SELECT m_le2.ledger_id FROM ledger_entries m_le2
                    JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id
                    LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id
                    WHERE m_le2.person_id = personnel.id 
                    AND (m_le2.ledger_id LIKE '%mission%')
                    AND DATE(m_v2_from.value_date) <= '{$today}'
                    AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v2_res 
                        JOIN ledger_fields m_lf2_res ON m_le2.ledger_id = m_lf2_res.ledger_id AND m_lf2_res.`key` IN ('result')
                        WHERE m_v2_res.entry_id = m_le2.id AND m_v2_res.field_id = m_lf2_res.id AND m_v2_res.value_string IS NOT NULL AND m_v2_res.value_string != ''
                    )
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND v1.field_id = {$fields['intDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['intDegT']} AND DATE(v2.value_date) < '{$today}')) THEN 'internal-delegation-ledger'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND v1.field_id = {$fields['extDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['extDegT']} AND DATE(v2.value_date) < '{$today}')) THEN 'external-delegation-ledger'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}')) THEN 'foreign-ministry-secondment-ledger'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}')) THEN 'absent-personnel-ledger'
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) <= '{$today}')) THEN 'suspended-personnel-ledger'
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le.person_id = personnel.id 
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                ) THEN (
                    SELECT le2.ledger_id FROM ledger_entries le2
                    INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le2.person_id = personnel.id 
                    AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le2.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND ((le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']}) OR (le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']})) AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')) THEN (SELECT le2.ledger_id FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND ((le2.ledger_id = 'annual-leave-ledger' AND v1b.field_id = {$fields['annF']} AND v2b.field_id = {$fields['annT']}) OR (le2.ledger_id = 'emergency-leave-ledger' AND v1b.field_id = {$fields['emgF']} AND v2b.field_id = {$fields['emgT']}) OR (le2.ledger_id = 'sick-leave-ledger' AND v1b.field_id = {$fields['sckF']} AND v2b.field_id = {$fields['sckT']}) OR (le2.ledger_id = 'special-leave-ledger' AND v1b.field_id = {$fields['spcF']} AND v2b.field_id = {$fields['spcT']}) OR (le2.ledger_id = 'hajj-umrah-ledger' AND v1b.field_id = {$fields['hajjF']} AND v2b.field_id = {$fields['hajjT']})) AND DATE(v1b.value_date) <= '{$today}' AND (v2b.value_date IS NULL OR DATE(v2b.value_date) >= '{$today}') LIMIT 1)
                WHEN EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}')) THEN 'hospital'
                WHEN EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}') THEN 'absence'
                WHEN EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}')) THEN 'rest'
                ELSE NULL
            END
        ";

        // SQL Fragment for Expiry Date (until)
        $statusUntilSql = "
            CASE 
                WHEN {$activeTeamExistsSql} THEN {$activeTeamEndDateSql}
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries m_le 
                    JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                    LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                    WHERE m_le.person_id = personnel.id 
                    AND (m_le.ledger_id LIKE '%mission%')
                    AND DATE(m_v_from.value_date) <= '{$today}'
                    AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v_res 
                        JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                        WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
                    )
                ) THEN (
                    SELECT m_v2_to.value_date FROM ledger_entries m_le2
                    JOIN ledger_fields m_lf2_from ON m_le2.ledger_id = m_lf2_from.ledger_id AND m_lf2_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v2_from ON m_le2.id = m_v2_from.entry_id AND m_lf2_from.id = m_v2_from.field_id
                    LEFT JOIN ledger_fields m_lf2_to ON m_le2.ledger_id = m_lf2_to.ledger_id AND m_lf2_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v2_to ON m_le2.id = m_v2_to.entry_id AND m_lf2_to.id = m_v2_to.field_id
                    WHERE m_le2.person_id = personnel.id 
                    AND (m_le2.ledger_id LIKE '%mission%')
                    AND DATE(m_v2_from.value_date) <= '{$today}'
                    AND (m_v2_to.value_date IS NULL OR DATE(m_v2_to.value_date) >= '{$today}')
                    LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND v1.field_id = {$fields['intDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['intDegT']} AND DATE(v2.value_date) < '{$today}')) THEN (SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND le2.ledger_id = 'internal-delegation-ledger' AND v2b.field_id = {$fields['intDegT']} LIMIT 1)
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND v1.field_id = {$fields['extDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['extDegT']} AND DATE(v2.value_date) < '{$today}')) THEN (SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND le2.ledger_id = 'external-delegation-ledger' AND v2b.field_id = {$fields['extDegT']} LIMIT 1)
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}')) THEN (SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND le2.ledger_id = 'foreign-ministry-secondment-ledger' AND v2b.field_id = {$fields['forMinT']} LIMIT 1)
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le.person_id = personnel.id 
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                ) THEN (
                    SELECT v_to.value_date FROM ledger_entries le2
                    INNER JOIN ledger_entry_values v_from ON le2.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le2.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le2.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le2.person_id = personnel.id AND (le2.ledger_id LIKE '%training%' OR le2.ledger_id LIKE '%teams%') LIMIT 1
                )
                WHEN EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger') AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')) THEN (SELECT v2b.value_date FROM ledger_entries le2 JOIN ledger_entry_values v1b ON le2.id = v1b.entry_id JOIN ledger_entry_values v2b ON le2.id = v2b.entry_id WHERE le2.person_id = personnel.id AND le2.ledger_id IN ('annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger', 'special-leave-ledger') AND DATE(v1b.value_date) <= '{$today}' AND (v2b.value_date IS NULL OR DATE(v2b.value_date) >= '{$today}') LIMIT 1)
                WHEN EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}')) THEN (SELECT end_date FROM hospitals h2 WHERE h2.personnel_id = personnel.id AND DATE(h2.start_date) <= '{$today}' AND (h2.end_date IS NULL OR DATE(h2.end_date) >= '{$today}') LIMIT 1)
                WHEN EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}')) THEN (SELECT to_date FROM rests WHERE personnel_id = personnel.id AND DATE(from_date) <= '{$today}' AND (to_date IS NULL OR DATE(to_date) >= '{$today}') LIMIT 1)
                ELSE NULL
            END
        ";

        $prioritySql = "
            CASE 
                WHEN {$activeTeamExistsSql} THEN 0
                WHEN EXISTS (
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
                ) THEN 1
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries m_le 
                    JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate')
                    JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id
                    LEFT JOIN ledger_fields m_lf_to ON m_le.ledger_id = m_lf_to.ledger_id AND m_lf_to.`key` = 'returnDate'
                    LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_lf_to.id = m_v_to.field_id
                    WHERE m_le.person_id = personnel.id 
                    AND (m_le.ledger_id LIKE '%mission%' AND m_le.ledger_id != 'daily-mission-ledger')
                    AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59'))
                    AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values m_v_res 
                        JOIN ledger_fields m_lf_res ON m_le.ledger_id = m_lf_res.ledger_id AND m_lf_res.`key` IN ('result')
                        WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = m_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''
                    )
                ) THEN 2
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND v1.field_id = {$fields['intDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['intDegT']} AND DATE(v2.value_date) < '{$today}')) THEN 3
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND v1.field_id = {$fields['extDegF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['extDegT']} AND DATE(v2.value_date) < '{$today}')) THEN 4
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}')) THEN 5
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}')) THEN 6
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) <= '{$today}')) THEN 7
                WHEN EXISTS (SELECT 1 FROM hospitals WHERE hospitals.personnel_id = personnel.id AND DATE(hospitals.start_date) <= '{$today}' AND (hospitals.end_date IS NULL OR DATE(hospitals.end_date) >= '{$today}')) THEN 8
                WHEN EXISTS (SELECT 1 FROM ledger_entry_values v JOIN ledger_entries le ON v.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id IN ('major-penalties-ledger', 'minor-penalties-ledger') AND DATE(v.value_date) = '{$today}') THEN 9
                WHEN EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}') THEN 10
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    INNER JOIN ledger_entry_values v_from ON le.id = v_from.entry_id AND v_from.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('startDate', 'durationFrom', 'basicTrainingFrom'))
                    LEFT JOIN ledger_entry_values v_to ON le.id = v_to.entry_id AND v_to.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('endDate', 'durationTo', 'basicTrainingTo'))
                    WHERE le.person_id = personnel.id 
                    AND (le.ledger_id LIKE '%training%' OR le.ledger_id LIKE '%teams%')
                    AND DATE(v_from.value_date) <= '{$today}'
                    AND (v_to.value_date IS NULL OR DATE(v_to.value_date) >= '{$today}')
                    AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v_res WHERE v_res.entry_id = le.id AND v_res.field_id IN (SELECT id FROM ledger_fields WHERE ledger_id = le.ledger_id AND `key` IN ('result')) AND v_res.value_string IS NOT NULL AND v_res.value_string != '')
                ) THEN 11
                WHEN EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    JOIN ledger_entry_values v1 ON le.id = v1.entry_id 
                    JOIN ledger_entry_values v2 ON le.id = v2.entry_id 
                    WHERE le.person_id = personnel.id 
                    AND (
                        (le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']}) OR
                        (le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']}) OR
                        (le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']}) OR
                        (le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']})
                    )
                    AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}')
                ) THEN 12
                WHEN EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}')) THEN 13
                ELSE 14
            END
        ";

        // Determine which department to filter by
        $requestedDeptId = $request->input('department_id');
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // Final filter ID: request param > default dept
        $filterDeptId = $requestedDeptId ?: $defaultDeptId;

        $query = Personnel::query()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('sub_departments as parent_sub_departments', 'sub_departments.parent_id', '=', 'parent_sub_departments.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('governates', 'personnel.governorate_id', '=', 'governates.id')
            ->select(
                'personnel.*',
                'ranks.title as rank_title',
                'sub_departments.name as sub_department_name',
                'parent_sub_departments.name as parent_sub_department_name',
                'departments.name as department_name',
                'governates.governate_name',
                DB::raw("TIMESTAMPDIFF(YEAR, personnel.birth_date, CURDATE()) as age")
            )
            ->selectRaw("({$statusLabelSql}) as status_label")
            ->selectRaw("({$statusLedgerSql}) as status_ledger_id")
            ->selectRaw("({$statusUntilSql}) as status_until")
            ->selectRaw("({$prioritySql}) as status_priority")
            ->selectRaw("
                EXISTS (
                    SELECT 1 FROM ledger_entries le 
                    WHERE le.person_id = personnel.id 
                    AND (
                        (le.ledger_id = 'weapons-ban-medical-ledger' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = le.id AND v.field_id = {$fields['banMed']} AND DATE(v.value_date) <= '{$today}' AND v.value_date IS NOT NULL)) OR
                        (le.ledger_id = 'weapons-ban-criminal-ledger' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = le.id AND v.field_id = {$fields['banCrim']} AND DATE(v.value_date) <= '{$today}' AND v.value_date IS NOT NULL)) OR
                        (le.ledger_id = 'weapons-ban-political-ledger' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = le.id AND v.field_id = {$fields['banPol']} AND DATE(v.value_date) <= '{$today}' AND v.value_date IS NOT NULL))
                    )
                ) as is_weapons_banned
            ");

        if ($filterDeptId) {
            $query->where('personnel.department_id', $filterDeptId);
        }

        if ($request->filled('search.value') || $request->filled('search_value')) {
            $searchTerm = $request->input('search.value') ?? $request->input('search_value');
            $pattern = \App\Helpers\ArabicHelper::getRegexPattern($searchTerm);

            $query->where(function ($q) use ($searchTerm, $pattern) {
                // Use REGEXP for name but LIKE for numbers/ids for performance
                $q->whereRaw("personnel.name REGEXP ?", [$pattern]);
                $q->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%')
                    ->orWhere('personnel.excel_m', 'like', '%' . $searchTerm . '%')
                    ->orWhereRaw("ranks.title REGEXP ?", [$pattern])
                    ->orWhereRaw("sub_departments.name REGEXP ?", [$pattern])
                    ->orWhereRaw("departments.name REGEXP ?", [$pattern])
                    ->orWhereRaw("governates.governate_name REGEXP ?", [$pattern]);
            });

        }

        if ($request->filled('name')) {
            $query->whereRaw("personnel.name REGEXP ?", [\App\Helpers\ArabicHelper::getRegexPattern($request->input('name'))]);
        }
        if ($request->filled('police_number')) {
            $query->where('personnel.police_number', 'like', '%' . $request->input('police_number') . '%');
        }
        if ($request->filled('department_id'))
            $query->where('personnel.department_id', $request->input('department_id'));
        if ($request->filled('sub_department_id')) {
            $subDeptId = (int) $request->input('sub_department_id');
            $subDeptIds = \App\Models\SubDepartment::getRecursiveIds($subDeptId);
            $query->whereIn('personnel.sub_department_id', $subDeptIds);
        }
        if ($request->filled('rank_id')) {
            $rankInput = $request->input('rank_id');
            if (is_numeric($rankInput))
                $query->where('personnel.rank_id', $rankInput);
            else
                $query->whereRaw("ranks.title REGEXP ?", [\App\Helpers\ArabicHelper::getRegexPattern($rankInput)]);
        }
        if ($request->filled('governorate_id'))
            $query->where('personnel.governorate_id', $request->input('governorate_id'));
        if ($request->input('has_license') == '1') {
            $query->where(function ($q) {
                $q->where('personnel.is_driver', true)
                    ->orWhereNotNull('personnel.license_expiry_date');
            });
        }
        if ($request->filled('status')) {
            $status = $request->input('status');
            $normStatus = \App\Helpers\ArabicHelper::normalize($status);

            $normStatusMission = \App\Helpers\ArabicHelper::normalize('مأمورية');
            $normStatusDelegation1 = \App\Helpers\ArabicHelper::normalize('ندب');
            $normStatusDelegation2 = \App\Helpers\ArabicHelper::normalize('إنتداب');

            if ($normStatus === $normStatusMission) {
                $query->whereRaw("({$statusLabelNoDateSql}) LIKE ?", ['%مأمورية%']);
            } elseif ($normStatus === $normStatusDelegation1 || $normStatus === $normStatusDelegation2) {
                $query->whereRaw("(({$statusLabelNoDateSql}) LIKE ? OR ({$statusLabelNoDateSql}) LIKE ?)", ['%ندب%', '%إنتداب%']);
            } else {
                // For specific statuses like "ندب خارجي" or "ندب وزارة الخارجية"
                $query->whereRaw("({$statusLabelNoDateSql}) LIKE ?", ["%{$status}%"]);
            }

            // Check for secondary status additions in the filter string
            $normVacation = \App\Helpers\ArabicHelper::normalize('أجازة');
            $normRest = \App\Helpers\ArabicHelper::normalize('راحة');
            $normAbsence = \App\Helpers\ArabicHelper::normalize('غياب');

            if (str_contains($normStatus, $normVacation)) {
                // Only include if it's the PRIMARY status (starts with Vacation or Hajj)
                $query->whereRaw("({$statusLabelNoDateSql}) REGEXP ?", ['^(أجازة|حج وعمرة)']);
            }
            if (str_contains($normStatus, $normRest)) {
                $query->whereRaw("({$statusLabelNoDateSql}) LIKE ?", ['%راحة%']);
            }
            if (str_contains($normStatus, $normAbsence)) {
                $query->whereRaw("({$statusLabelNoDateSql}) LIKE ?", ['%غياب%']);
            }
        }
        if ($request->filled('order_by_rank') && $request->input('order_by_rank') == 'true') {
            $query->orderBy('personnel.rank_id', 'asc')
                ->orderBy('personnel.police_number', 'asc')
                ->orderBy('personnel.seniority_order', 'asc');
        } else if (!$request->has('order')) {
            $query->orderByRaw('CAST(personnel.excel_m AS UNSIGNED) asc');
        }
        $query->doesntHaveExternalTransfers();

        return DataTables::of($query)
            ->filter(function ($query) use ($request) {
                if ($request->filled('search.value')) {
                    $keyword = $request->input('search.value');
                    $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                    $query->where(function ($q) use ($pattern, $keyword) {
                        $q->where('personnel.name', 'REGEXP', $pattern)
                            ->orWhere('personnel.police_number', 'LIKE', "%{$keyword}%")
                            ->orWhere('ranks.title', 'REGEXP', $pattern)
                            ->orWhere('sub_departments.name', 'REGEXP', $pattern)
                            ->orWhere('governates.governate_name', 'REGEXP', $pattern);
                    });
                }
            }, true)  // true = override DataTables auto-filter (prevents 'Unknown column' on computed cols)
            ->addIndexColumn()
            ->addColumn('rank', function ($row) {
                return $row->rank_title ?? ($row->rank ? $row->rank->title : '-');
            })
            ->addColumn('status_target_url', function ($row) {
                if ($row->status_label === 'في العمل' || empty($row->status_ledger_id))
                    return null;

                $label = $row->status_label;
                $ledgerId = $row->status_ledger_id;
                $personId = $row->id;
                $personName = urlencode($row->name);
                $highlightParam = "&highlight_person_id={$personId}";
                $commonParams = "&search={$personName}" . $highlightParam;

                if ($ledgerId === 'internal-mission-ledger' || $label === 'مأمورية داخلية')
                    return route('missions.index') . '?tab=internal' . $commonParams;
                if ($ledgerId === 'external-mission-ledger' || $label === 'مأمورية خارجية')
                    return route('missions.index') . '?tab=external' . $commonParams;
                if ($ledgerId === 'peacekeeping-mission-ledger' || $label === 'مأمورية حفظ السلام')
                    return route('missions.index') . '?tab=peacekeeping' . $commonParams;
                if ($ledgerId === 'daily-mission-ledger' || $label === 'مأمورية يومية')
                    return route('missions.index') . '?tab=daily' . $commonParams;

                if (str_contains($label, 'مأمورية'))
                    return route('missions.index') . '?tab=internal' . $commonParams;

                if ($ledgerId === 'internal-delegation-ledger' || $label === 'ندب داخلي')
                    return route('secondments.index') . '?tab=internal-delegation-ledger' . $commonParams;
                if ($ledgerId === 'external-delegation-ledger' || $label === 'ندب خارجي')
                    return route('secondments.index') . '?tab=external-delegation-ledger' . $commonParams;
                if ($ledgerId === 'foreign-ministry-secondment-ledger' || $label === 'ندب وزارة الخارجية')
                    return route('secondments.index') . '?tab=foreign-ministry-secondment-ledger' . $commonParams;

                if ($ledgerId === 'rest' || $label === 'راحة')
                    return route('rests.index') . '?tab=current' . $commonParams;
                if ($ledgerId === 'absence' || $label === 'غياب')
                    return route('absences.index') . '?' . ltrim($commonParams, '&');

                if (str_contains($ledgerId, 'leave-ledger') || $label === 'أجازة')
                    return route('vacations.index') . '?' . ltrim($commonParams, '&');
                if ($ledgerId === 'team' || str_contains($ledgerId, 'training') || str_contains($ledgerId, 'teams') || str_contains($label, 'فرقة'))
                    return route('teams.index') . '?tab=teams' . $commonParams;

                return route('ledgers.view', ['id' => $ledgerId]) . '?' . ltrim($commonParams, '&');
            })
            ->filterColumn('rank', function ($query, $keyword) {
                $pattern = \App\Helpers\ArabicHelper::getRegexPattern($keyword);
                $query->whereRaw("ranks.title REGEXP ?", [$pattern]);
            })
            ->orderColumn('rank', function ($query, $order) {
                // ranks table is already joined now
                $query->orderBy('ranks.title', $order);
            })
            ->orderColumn('excel_m', function ($query, $order) {
                $query->orderByRaw('CAST(excel_m AS UNSIGNED) ' . $order);
            })
            ->addColumn('sub_department', function ($row) {
                if (!empty($row->parent_sub_department_name)) {
                    return $row->parent_sub_department_name . ' - ' . $row->sub_department_name;
                }
                return $row->sub_department_name ?? ($row->subDepartment ? $row->subDepartment->name : '-');
            })
            ->orderColumn('sub_department', function ($query, $order) {
                $query->orderBy('sub_departments.name', $order);
            })
            ->addColumn('governorate', function ($row) {
                return $row->governate_name ?? ($row->governorate ? $row->governorate->governate_name : '-');
            })
            ->orderColumn('governorate', function ($query, $order) {
                $query->orderBy('governates.governate_name', $order);
            })
            ->addColumn('status', function ($row) {
                $normLabel = \App\Helpers\ArabicHelper::normalize($row->status_label);
                return [
                    'label' => $row->status_label,
                    'color' => match (true) {
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('سجن')) => 'rose',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('فرقة')) => 'violet',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('منقطع')) => 'red',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('غياب')) => 'amber',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('موقوف')) => 'fuchsia',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('جزاء اليوم')) => 'red',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('أجازة')) => 'orange',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('ندب')) || str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('إنتداب')) => 'blue',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('إعارة')) => 'blue',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية يومية')) => 'cyan',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية داخلية')) => 'teal',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية خارجية')) => 'teal',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية حفظ السلام')) => 'teal',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('مأمورية')) => 'teal',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('حفظ سلام')) => 'teal',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('راحة')) => 'indigo',
                        str_contains($normLabel, \App\Helpers\ArabicHelper::normalize('في العمل')) => 'emerald',
                        default => 'slate'
                    },
                    'until' => $row->status_until,
                    'ledger_id' => $row->status_ledger_id
                ];
            })
            ->editColumn('hire_date', function ($row) {
                return Carbon::parse($row->hire_date)->format('Y-m-d');
            })
            ->orderColumn('status', function ($query, $order) {
                $query->orderBy('status_priority', $order);
            })
            ->make(true);
    }

    public function printPreview(Request $request)
    {
        $defaultDept = Department::where('default', true)->first();
        return Inertia::render('dashboard/persons/PrintPreview', [
            'print_settings' => $defaultDept,
            'filters' => $request->all(),
        ]);
    }

    public function inquiry()
    {
        $ranks = Rank::all();
        $rankCategories = \App\Models\RankCategory::all();
        $governates = Governate::all();

        return Inertia::render('dashboard/persons/Inquiry', [
            'ranks' => $ranks,
            'rankCategories' => $rankCategories,
            'governates' => $governates,
        ]);
    }

    public function inquiryData(Request $request)
    {
        $targetDate = $request->input('target_date', Carbon::now()->format('Y-m-d'));

        $transferDateBinFieldId = DB::table('ledger_fields')->where('ledger_id', 'external-departments-transfers-ledger')->where('key', 'transferDate')->value('id') ?? 0;
        $returnDateBinFieldId = DB::table('ledger_fields')->where('ledger_id', 'external-departments-transfers-ledger')->where('key', 'returnDate')->value('id') ?? 0;

        $query = Personnel::query()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('sub_departments as parent_sub_departments', 'sub_departments.parent_id', '=', 'parent_sub_departments.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('governates', 'personnel.governorate_id', '=', 'governates.id')
            ->select(
                'personnel.*',
                'ranks.title as rank_title',
                'departments.name as department_name',
                'governates.governate_name'
            )
            ->selectRaw("CASE WHEN parent_sub_departments.name IS NOT NULL THEN CONCAT(parent_sub_departments.name, ' - ', sub_departments.name) ELSE sub_departments.name END as sub_department_name")
            ->selectRaw("TIMESTAMPDIFF(YEAR, personnel.birth_date, ?) as age", [$targetDate])
            ->selectRaw("TIMESTAMPDIFF(YEAR, personnel.hire_date, ?) as service_duration", [$targetDate])
            ->selectRaw("
                EXISTS (
                    SELECT 1 FROM ledger_entries le
                    JOIN ledger_entry_values v1 ON le.id = v1.entry_id AND v1.field_id = {$transferDateBinFieldId}
                    WHERE le.person_id = personnel.id 
                    AND le.ledger_id = 'external-departments-transfers-ledger' 
                    AND le.is_archived = false
                    AND DATE(v1.value_date) <= '{$targetDate}'
                    AND NOT EXISTS (
                        SELECT 1 FROM ledger_entry_values v2 
                        WHERE v2.entry_id = le.id 
                        AND v2.field_id = {$returnDateBinFieldId}
                        AND v2.value_date IS NOT NULL 
                        AND DATE(v2.value_date) <= '{$targetDate}'
                    )
                ) as is_transferred
            ");

        if ($request->filled('order_by_rank') && $request->input('order_by_rank') == 'true') {
            $query->orderBy('personnel.rank_id', 'asc')
                ->orderBy('personnel.police_number', 'asc');
        } else if (!$request->has('order')) {
            // Default to rank sort as it was originally
            $query->orderBy('personnel.rank_id', 'asc')
                ->orderBy('personnel.police_number', 'asc');
        }

        // Filter by default department
        $defaultDept = Department::where('default', true)->first();
        if ($defaultDept) {
            $query->where('personnel.department_id', $defaultDept->id);
        }

        // Exclude personnel with external transfers
        $query->doesntHaveExternalTransfers();

        // Basic Search
        if ($request->filled('search.value')) {
            $searchTerm = $request->input('search.value');

            $query->where(function ($q) use ($searchTerm) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'personnel.name', $searchTerm);
                $q->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%')
                    ->orWhere('personnel.excel_m', 'like', '%' . $searchTerm . '%');
                \App\Helpers\ArabicHelper::orWrapSearchQuery($q, 'ranks.title', $searchTerm);
                \App\Helpers\ArabicHelper::orWrapSearchQuery($q, 'sub_departments.name', $searchTerm);
                \App\Helpers\ArabicHelper::orWrapSearchQuery($q, 'departments.name', $searchTerm);
                \App\Helpers\ArabicHelper::orWrapSearchQuery($q, 'governates.governate_name', $searchTerm);
            });
        }

        // Advanced Filters
        if ($request->filled('rank_ids')) {
            $rankIds = is_array($request->input('rank_ids')) ? $request->input('rank_ids') : explode(',', $request->input('rank_ids'));
            $query->whereIn('personnel.rank_id', $rankIds);
        }

        if ($request->filled('rank_category_id')) {
            $query->where('ranks.rank_category_id', $request->input('rank_category_id'));
        }

        if ($request->filled('governorate_id')) {
            $query->where('personnel.governorate_id', $request->input('governorate_id'));
        }

        if ($request->filled('religion')) {
            $query->where('personnel.religion', $request->input('religion'));
        }

        if ($request->filled('age')) {
            $age = (int) $request->input('age');
            $query->where('personnel.birth_date', '>=', DB::raw("DATE_SUB('{$targetDate}', INTERVAL {$age} YEAR)"));
        }

        if ($request->filled('age_range')) {
            $range = $request->input('age_range');
            if ($range === 'under_30')
                $query->whereRaw("TIMESTAMPDIFF(MONTH, personnel.birth_date, ?) <= 360", [$targetDate]);
            elseif ($range === 'under_40')
                $query->whereRaw("TIMESTAMPDIFF(MONTH, personnel.birth_date, ?) <= 480", [$targetDate]);
            elseif ($range === 'exactly_40')
                $query->whereRaw("TIMESTAMPDIFF(MONTH, personnel.birth_date, ?) = 480", [$targetDate]);
            elseif ($range === 'under_50')
                $query->whereRaw("TIMESTAMPDIFF(MONTH, personnel.birth_date, ?) <= 600", [$targetDate]);
            elseif ($range === 'above_50')
                $query->whereRaw("TIMESTAMPDIFF(MONTH, personnel.birth_date, ?) > 600", [$targetDate]);
        }

        if ($request->filled('service_range')) {
            $range = $request->input('service_range');
            if (is_numeric($range)) {
                $years = (int) $range;
                $query->whereRaw("TIMESTAMPDIFF(YEAR, personnel.hire_date, ?) >= ?", [$targetDate, $years]);
            } elseif (strpos($range, 'under_') === 0) {
                $years = (int) str_replace('under_', '', $range);
                $query->whereRaw("TIMESTAMPDIFF(YEAR, personnel.hire_date, ?) <= ?", [$targetDate, $years]);
            } elseif ($range === 'above_20' || $range === 'above_30') {
                $years = $range === 'above_30' ? 30 : 20;
                $query->whereRaw("TIMESTAMPDIFF(YEAR, personnel.hire_date, ?) > ?", [$targetDate, $years]);
            }
        }

        // Exclusion Filters (Switches)

        if ($request->boolean('exclude_weapons_ban')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->whereIn('ledger_entries.ledger_id', [
                        'weapons-ban-criminal-ledger',
                        'weapons-ban-political-ledger',
                        'weapons-ban-medical-ledger'
                    ])
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_medical_decisions')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'medical-decisions-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_suspended')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'suspended-personnel-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_absent')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'absent-personnel-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_peacekeeping')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'peacekeeping-mission-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_university_enrollment')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'university-enrollment-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_foreign_ministry')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'foreign-ministry-secondment-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        if ($request->boolean('exclude_judicial_and_reserve')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->whereIn('ledger_id', ['judicial-follow-up-ledger', 'reserve-transfer-ledger'])
                    ->where('is_archived', false);
            });
        }

        if ($request->boolean('exclude_secret_observation')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_id', 'secret-observation-ledger')
                    ->where('is_archived', false);
            });
        }

        if ($request->boolean('exclude_monthly_installments')) {
            $query->whereNotExists(function ($q) {
                $q->select(DB::raw(1))
                    ->from('ledger_entries')
                    ->whereColumn('ledger_entries.person_id', 'personnel.id')
                    ->where('ledger_entries.ledger_id', 'monthly-installments-ledger')
                    ->where('ledger_entries.is_archived', false);
            });
        }

        // ── Secret Reports: fetch evaluations for last 2 years dynamically ──
        $currentYear = (int) date('Y');
        $year1 = $currentYear - 1;  // e.g. 2025
        $year2 = $currentYear - 2;  // e.g. 2024
        $year3 = $currentYear - 3;  // e.g. 2023

        // ── Filter by secret report evaluation (multi-select evals + multi-select years) ──
        $secretReportEvalsRaw = $request->input('secret_report_evals', '');
        $secretReportEvals = array_filter(array_map('trim', explode(',', $secretReportEvalsRaw)));

        $secretReportYearsRaw = $request->input('secret_report_years', '');
        $secretReportYears = array_filter(array_map('trim', explode(',', $secretReportYearsRaw)));
        // If no years selected, default to both
        if (empty($secretReportYears)) {
            $secretReportYears = [strval($year1), strval($year2), strval($year3)];
        }


        // Fetch field IDs for 'year' and 'evaluation' from secret-reports-ledger
        $srYearFieldId = DB::table('ledger_fields')->where('ledger_id', 'secret-reports-ledger')->where('key', 'year')->value('id');
        $srEvalFieldId = DB::table('ledger_fields')->where('ledger_id', 'secret-reports-ledger')->where('key', 'evaluation')->value('id');

        if ($srYearFieldId && $srEvalFieldId) {
            // LEFT JOIN for year1 (e.g. 2025)
            $query->leftJoin(DB::raw("
                (SELECT le.person_id, MAX(lev_eval.value_string) AS secret_eval_y1
                 FROM ledger_entries le
                 JOIN ledger_entry_values lev_year  ON lev_year.entry_id  = le.id AND lev_year.field_id  = {$srYearFieldId}
                 JOIN ledger_entry_values lev_eval  ON lev_eval.entry_id  = le.id AND lev_eval.field_id  = {$srEvalFieldId}
                 WHERE le.ledger_id = 'secret-reports-ledger'
                 AND (lev_year.value_string = '{$year1}' OR lev_year.value_number = {$year1})
                 GROUP BY le.person_id) as sr_y1
            "), 'sr_y1.person_id', '=', 'personnel.id');

            // LEFT JOIN for year2 (e.g. 2024)
            $query->leftJoin(DB::raw("
                (SELECT le.person_id, MAX(lev_eval.value_string) AS secret_eval_y2
                 FROM ledger_entries le
                 JOIN ledger_entry_values lev_year  ON lev_year.entry_id  = le.id AND lev_year.field_id  = {$srYearFieldId}
                 JOIN ledger_entry_values lev_eval  ON lev_eval.entry_id  = le.id AND lev_eval.field_id  = {$srEvalFieldId}
                 WHERE le.ledger_id = 'secret-reports-ledger'
                 AND (lev_year.value_string = '{$year2}' OR lev_year.value_number = {$year2})
                 GROUP BY le.person_id) as sr_y2
            "), 'sr_y2.person_id', '=', 'personnel.id');
            // LEFT JOIN for year3 (e.g. 2023)
            $query->leftJoin(DB::raw("
                (SELECT le.person_id, MAX(lev_eval.value_string) AS secret_eval_y3
                 FROM ledger_entries le
                 JOIN ledger_entry_values lev_year  ON lev_year.entry_id  = le.id AND lev_year.field_id  = {$srYearFieldId}
                 JOIN ledger_entry_values lev_eval  ON lev_eval.entry_id  = le.id AND lev_eval.field_id  = {$srEvalFieldId}
                 WHERE le.ledger_id = 'secret-reports-ledger'
                 AND (lev_year.value_string = '{$year3}' OR lev_year.value_number = {$year3})
                 GROUP BY le.person_id) as sr_y3
            "), 'sr_y3.person_id', '=', 'personnel.id');


            $query->addSelect(DB::raw("sr_y1.secret_eval_y1, sr_y2.secret_eval_y2, sr_y3.secret_eval_y3"));

            // Apply evaluation filter on selected years
            if (!empty($secretReportEvals)) {
                $filterOnY1 = in_array(strval($year1), $secretReportYears);
                $filterOnY2 = in_array(strval($year2), $secretReportYears);
                $filterOnY3 = in_array(strval($year3), $secretReportYears);

                $evalsQuoted = implode(',', array_map(fn($e) => "'" . addslashes($e) . "'", $secretReportEvals));

                // Build OR conditions dynamically for whichever years are selected
                $yearConditions = [];
                if ($filterOnY1) $yearConditions[] = "sr_y1.secret_eval_y1 IN ({$evalsQuoted})";
                if ($filterOnY2) $yearConditions[] = "sr_y2.secret_eval_y2 IN ({$evalsQuoted})";
                if ($filterOnY3) $yearConditions[] = "sr_y3.secret_eval_y3 IN ({$evalsQuoted})";

                if (!empty($yearConditions)) {
                    $query->where(function ($q) use ($yearConditions) {
                        foreach ($yearConditions as $i => $cond) {
                            if ($i === 0) {
                                $q->whereRaw($cond);
                            } else {
                                $q->orWhereRaw($cond);
                            }
                        }
                    });
                }
            }
        } elseif (!empty($secretReportEvals)) {
            // If ledger fields not found but filter is set, return nothing
            $query->whereRaw('1 = 0');
        }

        return DataTables::of($query)
            ->filter(function ($query) {
                // We handle our own filtering above
            }, true)
            ->addIndexColumn()
            ->editColumn('birth_date', function ($row) {
                return $row->birth_date ? (is_string($row->birth_date) ? str_replace('-', '/', $row->birth_date) : $row->birth_date->format('Y/m/d')) : '-';
            })
            ->editColumn('hire_date', function ($row) {
                return $row->hire_date ? (is_string($row->hire_date) ? str_replace('-', '/', $row->hire_date) : $row->hire_date->format('Y/m/d')) : '-';
            })
            ->addColumn('secret_report_year1_label', fn($row) => $currentYear - 1)
            ->addColumn('secret_report_year2_label', fn($row) => $currentYear - 2)
            ->addColumn('secret_report_year3_label', fn($row) => $currentYear - 3)
            ->addColumn('secret_report_year1_eval', fn($row) => $row->secret_eval_y1 ?? null)
            ->addColumn('secret_report_year2_eval', fn($row) => $row->secret_eval_y2 ?? null)
            ->addColumn('secret_report_year3_eval', fn($row) => $row->secret_eval_y3 ?? null)
            ->orderColumn('secret_report_year1_eval', function ($query, $order) {
                $query->orderBy('sr_y1.secret_eval_y1', $order);
            })
            ->orderColumn('secret_report_year2_eval', function ($query, $order) {
                $query->orderBy('sr_y2.secret_eval_y2', $order);
            })
            ->orderColumn('secret_report_year3_eval', function ($query, $order) {
                $query->orderBy('sr_y3.secret_eval_y3', $order);
            })
            ->make(true);
    }

    public function stats(Request $request)
    {
        $today = Carbon::today()->format('Y-m-d');

        // 1. Prefetch all relevant Field IDs to ensure SQL is hyper-fast and accurate
        $f = function ($l, $k) {
            return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0;
        };

        $fields = [
            'absF' => $f('absent-personnel-ledger', 'absenceDate'),
            'absT' => $f('absent-personnel-ledger', 'returnDate'),
            'susF' => $f('suspended-personnel-ledger', 'hireDate'),
            'susT' => $f('suspended-personnel-ledger', 'returnToWorkDate'),
            'intDegF' => $f('internal-delegation-ledger', 'delegationFrom'),
            'intDegT' => $f('internal-delegation-ledger', 'delegationTo'),
            'intDepF' => $f('internal-delegation-ledger', 'departureDate'),
            'intDepT' => $f('internal-delegation-ledger', 'returnDate'),
            'extDegF' => $f('external-delegation-ledger', 'delegationFrom'),
            'extDegT' => $f('external-delegation-ledger', 'delegationTo'),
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
        ];

        // SQL Fragments for active team check
        $teamSql = "EXISTS (SELECT 1 FROM team_personnel tp JOIN teams t ON tp.team_id = t.id WHERE tp.personnel_id = personnel.id AND t.status = 'active')";

        // Define Independent SQL Conditions for each status
        $conds = [
            'team' => $teamSql,
            'absent' => "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'absent-personnel-ledger' AND v1.field_id = {$fields['absF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['absT']} AND DATE(v2.value_date) <= '{$today}'))",
            'suspended' => "EXISTS (SELECT 1 FROM ledger_entry_values v1 JOIN ledger_entries le ON v1.entry_id = le.id WHERE le.person_id = personnel.id AND le.ledger_id = 'suspended-personnel-ledger' AND v1.field_id = {$fields['susF']} AND DATE(v1.value_date) <= '{$today}' AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['susT']} AND DATE(v2.value_date) <= '{$today}'))",
            'daily_mission' => "EXISTS (SELECT 1 FROM ledger_entries d_le JOIN ledger_fields d_lf_from ON d_le.ledger_id = d_lf_from.ledger_id AND d_lf_from.`key` = 'travelDate' JOIN ledger_entry_values d_v_from ON d_le.id = d_v_from.entry_id AND d_lf_from.id = d_v_from.field_id WHERE d_le.person_id = personnel.id AND d_le.is_archived = false AND d_le.ledger_id = 'daily-mission-ledger' AND (DATE(d_v_from.value_date) = '{$today}' OR d_v_from.value_string LIKE '{$today}%') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values d_v_res JOIN ledger_fields d_lf_res ON d_le.ledger_id = d_lf_res.ledger_id AND d_lf_res.`key` IN ('result') WHERE d_v_res.entry_id = d_le.id AND d_v_res.field_id = d_lf_res.id AND d_v_res.value_string IS NOT NULL AND d_v_res.value_string != ''))",
            'internal_mission' => "EXISTS (SELECT 1 FROM ledger_entries m_le JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id LEFT JOIN ledger_fields m_v_to_f ON m_le.ledger_id = m_v_to_f.ledger_id AND m_v_to_f.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_v_to_f.id = m_v_to.field_id WHERE m_le.person_id = personnel.id AND m_le.is_archived = false AND m_le.ledger_id = 'internal-mission-ledger' AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59')) AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v_res JOIN ledger_fields d_lf_res ON m_le.ledger_id = d_lf_res.ledger_id AND d_lf_res.`key` IN ('result') WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = d_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''))",
            'external_mission' => "EXISTS (SELECT 1 FROM ledger_entries m_le JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id LEFT JOIN ledger_fields m_v_to_f ON m_le.ledger_id = m_v_to_f.ledger_id AND m_v_to_f.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_v_to_f.id = m_v_to.field_id WHERE m_le.person_id = personnel.id AND m_le.is_archived = false AND m_le.ledger_id = 'external-mission-ledger' AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59')) AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v_res JOIN ledger_fields d_lf_res ON m_le.ledger_id = d_lf_res.ledger_id AND d_lf_res.`key` IN ('result') WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = d_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''))",
            'peace_mission' => "EXISTS (SELECT 1 FROM ledger_entries m_le JOIN ledger_fields m_lf_from ON m_le.ledger_id = m_lf_from.ledger_id AND m_lf_from.`key` IN ('travelDate', 'departureDate') JOIN ledger_entry_values m_v_from ON m_le.id = m_v_from.entry_id AND m_lf_from.id = m_v_from.field_id LEFT JOIN ledger_fields m_v_to_f ON m_le.ledger_id = m_v_to_f.ledger_id AND m_v_to_f.`key` = 'returnDate' LEFT JOIN ledger_entry_values m_v_to ON m_le.id = m_v_to.entry_id AND m_v_to_f.id = m_v_to.field_id WHERE m_le.person_id = personnel.id AND m_le.is_archived = false AND m_le.ledger_id = 'peacekeeping-mission-ledger' AND (DATE(m_v_from.value_date) <= '{$today}' OR (m_v_from.value_string IS NOT NULL AND m_v_from.value_string <= '{$today}T23:59:59')) AND (m_v_to.value_date IS NULL OR DATE(m_v_to.value_date) >= '{$today}') AND NOT EXISTS (SELECT 1 FROM ledger_entry_values m_v_res JOIN ledger_fields d_lf_res ON m_le.ledger_id = d_lf_res.ledger_id AND d_lf_res.`key` IN ('result') WHERE m_v_res.entry_id = m_le.id AND m_v_res.field_id = d_lf_res.id AND m_v_res.value_string IS NOT NULL AND m_v_res.value_string != ''))",
            'internal_delegation' => "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'internal-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['intDegF']} OR v1.field_id = {$fields['intDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['intDepT']} OR v2.field_id = {$fields['intDegT']}) AND DATE(v2.value_date) < '{$today}'))",
            'external_delegation' => "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'external-delegation-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND (v1.field_id = {$fields['extDegF']} OR v1.field_id = {$fields['extDepF']}) AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND (v2.field_id = {$fields['extDepT']} OR v2.field_id = {$fields['extDegT']}) AND DATE(v2.value_date) < '{$today}'))",
            'foreign_ministry' => "EXISTS (SELECT 1 FROM ledger_entries le WHERE le.person_id = personnel.id AND le.ledger_id = 'foreign-ministry-secondment-ledger' AND le.is_archived = false AND (EXISTS (SELECT 1 FROM ledger_entry_values v1 WHERE v1.entry_id = le.id AND v1.field_id = {$fields['forMinF']} AND DATE(v1.value_date) <= '{$today}')) AND NOT EXISTS (SELECT 1 FROM ledger_entry_values v2 WHERE v2.entry_id = le.id AND v2.field_id = {$fields['forMinT']} AND DATE(v2.value_date) < '{$today}'))",
            'annual_leave' => "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'annual-leave-ledger' AND v1.field_id = {$fields['annF']} AND v2.field_id = {$fields['annT']} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))",
            'emergency_leave' => "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'emergency-leave-ledger' AND v1.field_id = {$fields['emgF']} AND v2.field_id = {$fields['emgT']} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))",
            'sick_leave' => "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'sick-leave-ledger' AND v1.field_id = {$fields['sckF']} AND v2.field_id = {$fields['sckT']} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))",
            'special_leave' => "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'special-leave-ledger' AND v1.field_id = {$fields['spcF']} AND v2.field_id = {$fields['spcT']} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))",
            'hajj_leave' => "EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = 'hajj-umrah-ledger' AND v1.field_id = {$fields['hajjF']} AND v2.field_id = {$fields['hajjT']} AND DATE(v1.value_date) <= '{$today}' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '{$today}'))",
            'absence' => "EXISTS (SELECT 1 FROM absences WHERE absences.personnel_id = personnel.id AND DATE(absences.date) = '{$today}')",
            'rest' => "EXISTS (SELECT 1 FROM rests WHERE rests.personnel_id = personnel.id AND DATE(rests.from_date) <= '{$today}' AND (rests.to_date IS NULL OR DATE(rests.to_date) >= '{$today}'))",
        ];

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $applyFilters = function ($q) use ($request, $defaultDeptId) {
            // Apply department filters
            if ($request->filled('sub_department_id')) {
                $subDeptId = (int) $request->input('sub_department_id');
                $subDeptIds = \App\Models\SubDepartment::getRecursiveIds($subDeptId);
                $q->whereIn('personnel.sub_department_id', $subDeptIds);
            } else if ($request->filled('department_id')) {
                $q->where('personnel.department_id', $request->input('department_id'));
            } else if ($defaultDeptId) {
                $q->where('personnel.department_id', $defaultDeptId);
            }

            // Search query from datatable or basic search
            if ($request->filled('search.value') || $request->filled('search_value') || $request->filled('search')) {
                $searchTerm = $request->input('search.value') ?? $request->input('search_value') ?? $request->input('search');
                if (is_array($searchTerm)) {
                    $searchTerm = $searchTerm['value'] ?? '';
                }
                $pattern = \App\Helpers\ArabicHelper::getRegexPattern($searchTerm);

                $q->where(function ($sub) use ($searchTerm, $pattern) {
                    $sub->whereRaw("personnel.name REGEXP ?", [$pattern]);
                    $sub->orWhere('personnel.police_number', 'like', '%' . $searchTerm . '%')
                        ->orWhere('personnel.excel_m', 'like', '%' . $searchTerm . '%')
                        ->orWhereRaw("ranks.title REGEXP ?", [$pattern])
                        ->orWhereRaw("sub_departments.name REGEXP ?", [$pattern])
                        ->orWhereRaw("departments.name REGEXP ?", [$pattern])
                        ->orWhereRaw("governates.governate_name REGEXP ?", [$pattern]);
                });
            }

            if ($request->filled('name')) {
                $q->whereRaw("personnel.name REGEXP ?", [\App\Helpers\ArabicHelper::getRegexPattern($request->input('name'))]);
            }
            if ($request->filled('police_number')) {
                $q->where('personnel.police_number', 'like', '%' . $request->input('police_number') . '%');
            }
            if ($request->filled('rank_id')) {
                $rankInput = $request->input('rank_id');
                if (is_numeric($rankInput)) {
                    $q->where('personnel.rank_id', $rankInput);
                } else {
                    $q->whereRaw("ranks.title REGEXP ?", [\App\Helpers\ArabicHelper::getRegexPattern($rankInput)]);
                }
            }
            if ($request->filled('governorate_id')) {
                $q->where('personnel.governorate_id', $request->input('governorate_id'));
            }
            if ($request->input('has_license') == '1') {
                $q->where(function ($sub) {
                    $sub->where('personnel.is_driver', true)
                        ->orWhereNotNull('personnel.license_expiry_date');
                });
            }

            $q->doesntHaveExternalTransfers();
        };

        $query = Personnel::query()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('governates', 'personnel.governorate_id', '=', 'governates.id');

        // Independent selects
        $selectRaw = "count(*) as total";
        foreach ($conds as $key => $sql) {
            $selectRaw .= ", COUNT(CASE WHEN {$sql} THEN 1 END) as count_{$key}";
        }
        $query->selectRaw($selectRaw);

        // Apply filters
        $applyFilters($query);

        // Execution for aggregated independent stats
        $statsData = $query->get()->first();

        $config = [
            'team' => ['label' => 'فرقة', 'color' => 'violet', 'ledgerId' => 'teams'],
            'absent' => ['label' => 'منقطع', 'color' => 'red', 'ledgerId' => 'absent-personnel-ledger'],
            'suspended' => ['label' => 'موقوف', 'color' => 'fuchsia', 'ledgerId' => 'suspended-personnel-ledger'],
            'daily_mission' => ['label' => 'مأمورية يومية', 'color' => 'cyan', 'ledgerId' => 'daily-mission-ledger'],
            'internal_mission' => ['label' => 'مأمورية داخلية', 'color' => 'teal', 'ledgerId' => 'internal-mission-ledger'],
            'external_mission' => ['label' => 'مأمورية خارجية', 'color' => 'teal', 'ledgerId' => 'external-mission-ledger'],
            'peace_mission' => ['label' => 'مأمورية حفظ السلام', 'color' => 'teal', 'ledgerId' => 'peacekeeping-mission-ledger'],
            'internal_delegation' => ['label' => 'ندب داخلي', 'color' => 'blue', 'ledgerId' => 'internal-delegation-ledger'],
            'external_delegation' => ['label' => 'ندب خارجي', 'color' => 'blue', 'ledgerId' => 'external-delegation-ledger'],
            'foreign_ministry' => ['label' => 'ندب وزارة الخارجية', 'color' => 'blue', 'ledgerId' => 'foreign-ministry-secondment-ledger'],
            'annual_leave' => ['label' => 'أجازة دورية', 'color' => 'orange', 'ledgerId' => 'annual-leave-ledger'],
            'emergency_leave' => ['label' => 'أجازة طارئة', 'color' => 'orange', 'ledgerId' => 'emergency-leave-ledger'],
            'sick_leave' => ['label' => 'أجازة مرضية', 'color' => 'orange', 'ledgerId' => 'sick-leave-ledger'],
            'special_leave' => ['label' => 'أجازة خاصة', 'color' => 'orange', 'ledgerId' => 'special-leave-ledger'],
            'hajj_leave' => ['label' => 'أجازة حج وعمرة', 'color' => 'orange', 'ledgerId' => 'hajj-umrah-ledger'],
            'absence' => ['label' => 'غياب', 'color' => 'amber', 'ledgerId' => 'absent-personnel-ledger'],
            'rest' => ['label' => 'راحة', 'color' => 'indigo', 'ledgerId' => 'rests'],
        ];

        $stats = [];
        foreach ($config as $key => $meta) {
            $count = (int) $statsData->{"count_{$key}"};
            if ($count > 0) {
                $stats[] = [
                    'label' => $meta['label'],
                    'count' => $count,
                    'color' => $meta['color'],
                    'ledger_id' => $meta['ledgerId'],
                ];
            }
        }

        // Calculate "At Work" (Total - Anyone who has ANY active status)
        $allActiveSql = "(" . implode(" OR ", array_values($conds)) . ")";
        $activeAnyCountQuery = Personnel::query()
            ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
            ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
            ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
            ->leftJoin('governates', 'personnel.governorate_id', '=', 'governates.id');

        $applyFilters($activeAnyCountQuery);

        $activeAnyCount = $activeAnyCountQuery->whereRaw($allActiveSql)->count();

        $totalCount = (int) $statsData->total;
        $atWorkCount = max(0, $totalCount - $activeAnyCount);

        if ($atWorkCount > 0 || empty($stats)) {
            array_unshift($stats, [
                'label' => 'في العمل',
                'count' => $atWorkCount,
                'color' => 'emerald',
                'ledger_id' => null,
            ]);
        }

        return response()->json([
            'total' => $totalCount,
            'stats' => $stats
        ]);
    }

    public function add()
    {
        $ranks = Rank::all();
        $governates = Governate::all();
        $departments = Department::with('subDepartments:id,name,department_id,parent_id', 'subDepartments.parent:id,name')->get();
        $defaultDepartment = Department::with('subDepartments:id,name,department_id,parent_id', 'subDepartments.parent:id,name')->where('default', true)->first();
        return Inertia::render('dashboard/persons/add', [
            'ranks' => $ranks,
            'governates' => $governates,
            'departments' => $departments,
            'defaultDepartment' => $defaultDepartment,
        ]);
    }

    public function show($id)
    {
        $person = Personnel::with('rank', 'department', 'subDepartment')
            ->findOrFail($id);

        return response()->json([
            'data' => [
                'id' => $person->id,
                'name' => $person->name,
                'police_number' => $person->police_number,
                'rank' => $person->rank?->title,
                'department' => $person->department?->name,
                'subDepartment' => $person->subDepartment?->name,
                'birthDate' => $person->birth_date,
                'hireDate' => $person->hire_date,
                'assignedWork' => $person->assigned_work,
                'excel_m' => $person->excel_m,
                'license_start_date' => $person->license_start_date,
                'license_expiry_date' => $person->license_expiry_date,
            ]
        ]);
    }

    public function getRaw($id)
    {
        return response()->json(['data' => Personnel::findOrFail($id)]);
    }

    public function search(Request $request)
    {
        $search = $request->input('search', '');
        $firstNameOnly = filter_var($request->input('first_name_only', false), FILTER_VALIDATE_BOOLEAN);

        if (empty($search)) {
            return response()->json(['data' => []]);
        }

        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::with('rank', 'department', 'subDepartment');

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        if (!$request->has('include_transferred') || $request->input('include_transferred') != '1') {
            $query->doesntHaveExternalTransfers();
        }

        $query->where(function ($q) use ($search, $firstNameOnly) {
            if ($firstNameOnly) {
                // Assuming exact prefix matching for the first name using LIKE
                $q->where('name', 'like', $search . ' %')
                    ->orWhere('name', 'like', $search);
            } else {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'name', $search);
            }

            $q->orWhere('police_number', 'like', "%{$search}%")
                ->orWhere('id', 'like', "%{$search}%")
                ->orWhere('excel_m', 'like', "%{$search}%");
        });

        $personnel = $query->limit(10)
            ->get()
            ->map(function ($person) {
                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank?->title,
                    'department' => $person->department?->name,
                    'subDepartment' => $person->subDepartment?->name,
                    'birthDate' => $person->birth_date,
                    'hireDate' => $person->hire_date,
                    'assignedWork' => $person->assigned_work,
                    'excel_m' => $person->excel_m,
                    'is_weapons_banned' => $this->checkWeaponsBan($person->id),
                ];
            });

        return response()->json(['data' => $personnel]);
    }

    public function store(StorePersonnelRequest $request)
    {
        try {
            $data = $request->validated();

            // Handle image uploads
            if ($request->has('image') && $request->image) {
                $data['image'] = $this->storeBase64Image($request->image, 'personnel');
            }

            if ($request->has('id_card_image') && $request->id_card_image) {
                $data['id_card_image'] = $this->storeBase64Image($request->id_card_image, 'id-cards');
            }

            if ($request->has('license_image') && $request->license_image) {
                $data['license_image'] = $this->storeBase64Image($request->license_image, 'licenses');
            }

            // Log incoming data for debugging
            Log::info('Personnel Store Request Data:', $data);

            $personnel = Personnel::create($data);

            event(new PersonnelCreated($personnel, auth()->user()));

            return redirect()->route('persons.index')->with('success', 'تم إضافة الفرد بنجاح');
        } catch (\Exception $e) {
            Log::error('Personnel Store Error:', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            return redirect()->back()->withErrors(['error' => 'حدث خطأ: ' . $e->getMessage()]);
        }
    }

    public function view(Request $request, $id)
    {
        $person = Personnel::with('rank', 'department', 'subDepartment', 'governorate', 'teams')->findOrFail($id);
        $ranks = Rank::all();
        $governates = Governate::all();
        $departments = Department::with('subDepartments:id,name,department_id')->get();

        // Check current status using helper
        $currentStatus = \App\Helpers\PersonnelHelper::getCurrentStatus($id);

        $mode = $request->input('mode', 'year');
        $currentYear = (int) date('Y');
        $year = (int) $request->input('year', $currentYear);
        $from = $request->input('from');
        $to = $request->input('to');
        $fromYear = $request->input('from_year');
        $toYear = $request->input('to_year');

        $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
        $yearExpr = $isSqlite ? "strftime('%Y', created_at)" : "YEAR(created_at)";

        // Standard ledger entries
        $dbYearsQuery = LedgerEntry::where('person_id', $id);
        
        // Include years from cultural-parade-ledger where they participated
        $participantsFieldId = DB::table('ledger_fields')
            ->where('ledger_id', 'cultural-parade-ledger')
            ->where('key', 'participants')
            ->value('id');
        if ($participantsFieldId) {
            $dbYearsQuery->orWhere(function($q) use ($participantsFieldId, $id) {
                $q->where('ledger_id', 'cultural-parade-ledger')
                  ->whereExists(function($sub) use ($participantsFieldId, $id) {
                      $sub->select(DB::raw(1))
                          ->from('ledger_entry_values')
                          ->whereColumn('entry_id', 'ledger_entries.id')
                          ->where('field_id', $participantsFieldId)
                          ->where(function($sq) use ($id) {
                              $sq->whereJsonContains('value_json', [['value' => (int) $id]])
                                 ->orWhereJsonContains('value_json', [['value' => (string) $id]]);
                          });
                  });
            });
        }

        $dbYears = $dbYearsQuery->selectRaw("DISTINCT {$yearExpr} as year")
            ->pluck('year')
            ->map(fn($y) => (int) $y)
            ->filter(fn($y) => $y > 0)
            ->toArray();

        $availableYears = range(2000, $currentYear);
        foreach ($dbYears as $y) {
            if (!in_array($y, $availableYears)) {
                $availableYears[] = $y;
            }
        }
        rsort($availableYears);

        return Inertia::render('dashboard/persons/view', [
            'person' => $person,
            'ranks' => $ranks,
            'governates' => $governates,
            'departments' => $departments,
            'currentStatus' => $currentStatus,
            'is_weapons_banned' => $this->checkWeaponsBan($id),
            'filters' => [
                'mode' => $mode,
                'year' => $year,
                'from' => $from,
                'to' => $to,
                'from_year' => $fromYear,
                'to_year' => $toYear,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function ledgersReport(Request $request, $id)
    {
        $person = Personnel::with(['rank', 'department', 'subDepartment', 'governorate'])->findOrFail($id);

        // Determine filter mode and parameters
        $mode = $request->input('mode', 'year'); // 'year', 'range', 'year_range', or 'all'
        $currentYear = (int) date('Y');
        $year = (int) $request->input('year', $currentYear);
        $from = $request->input('from');
        $to = $request->input('to');
        $fromYear = $request->input('from_year');
        $toYear = $request->input('to_year');

        // Get available years: from hire year or 2000 to current year, plus any year containing ledger entries
        $startYear = 1900;
        $endYear = $currentYear;
        if ($person->hire_date) {
            $hireYear = (int) date('Y', strtotime($person->hire_date));
            if ($hireYear > 1900 && $hireYear < $startYear) {
                $startYear = $hireYear;
            }
        }
        $dbYears = LedgerEntry::where('person_id', $id)
            ->selectRaw('DISTINCT YEAR(created_at) as year')
            ->pluck('year')
            ->map(fn($y) => (int) $y)
            ->toArray();

        $availableYears = range($startYear, $endYear);
        foreach ($dbYears as $y) {
            if (!in_array($y, $availableYears)) {
                $availableYears[] = $y;
            }
        }
        rsort($availableYears);

        // Build the entry filter closure
        $entryFilter = function ($q) use ($id, $mode, $year, $from, $to, $fromYear, $toYear) {
            $q->where('person_id', $id)->with('values');

            if ($mode === 'year') {
                $q->whereYear('created_at', $year);
            } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                $q->whereRaw('YEAR(created_at) >= ?', [(int)$fromYear])
                  ->whereRaw('YEAR(created_at) <= ?', [(int)$toYear]);
            } elseif ($mode === 'range' && $from && $to) {
                $q->whereDate('created_at', '>=', $from)
                  ->whereDate('created_at', '<=', $to);
            }
            // mode === 'all' → no date filter
        };

        // Get all ledgers where this person has AT LEAST ONE entry matching the filter
        $ledgersData = \App\Models\LedgerDefinition::whereHas('entries', function ($q) use ($id, $mode, $year, $from, $to, $fromYear, $toYear) {
            $q->where('person_id', $id);

            if ($mode === 'year') {
                $q->whereYear('created_at', $year);
            } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                $q->whereRaw('YEAR(created_at) >= ?', [(int)$fromYear])
                  ->whereRaw('YEAR(created_at) <= ?', [(int)$toYear]);
            } elseif ($mode === 'range' && $from && $to) {
                $q->whereDate('created_at', '>=', $from)
                  ->whereDate('created_at', '<=', $to);
            }
        })->with([
                    'fields' => function ($q) {
                        $q->orderBy('sort_order');
                    },
                    'entries' => $entryFilter
                ])->get();

        $formattedLedgers = $ledgersData->map(function ($ledger) {
            return [
                'id' => $ledger->id,
                'name' => $ledger->name,
                'category' => $ledger->category,
                'description' => $ledger->description,
                'fields' => $ledger->fields->map(fn($f) => [
                    'key' => $f->key,
                    'label' => $f->label,
                    'type' => $f->type
                ]),
                'entries' => $ledger->entries->map(function ($entry) use ($ledger) {
                    $values = [];
                    foreach ($ledger->fields as $field) {
                        $valModel = $entry->values->firstWhere('field_id', $field->id);
                        $values[$field->key] = $valModel ? $this->getFieldValue($valModel, $field->type) : '-';
                    }
                    return [
                        'id' => $entry->id,
                        'serial_number' => $entry->serial_number,
                        'values' => $values
                    ];
                })
            ];
        });

        // Calculate age and service years for the report
        $birthDate = $person->birth_date ? \Illuminate\Support\Carbon::parse($person->birth_date) : null;
        $hireDate = $person->hire_date ? \Illuminate\Support\Carbon::parse($person->hire_date) : null;
        $today = now();

        $age = $birthDate ? $birthDate->diff($today) : null;
        $service = $hireDate ? $hireDate->diff($today) : null;

        return Inertia::render('dashboard/persons/LedgersReport', [
            'person' => [
                'id' => $person->id,
                'name' => $person->name,
                'police_number' => $person->police_number,
                'rank' => $person->rank?->title,
                'department' => $person->department?->name,
                'sub_department' => $person->subDepartment?->name,
                'governorate' => $person->governorate?->governate_name,
                'birth_date' => $birthDate ? $birthDate->format('Y-m-d') : null,
                'hire_date' => $hireDate ? $hireDate->format('Y-m-d') : null,
                'age_text' => $age ? "{$age->y} سنة و {$age->m} شهر و {$age->d} يوم" : '-',
                'service_text' => $service ? "{$service->y} سنة و {$service->m} شهر و {$service->d} يوم" : '-',
                'image' => $person->image,
            ],
            'ledgers' => $formattedLedgers,
            'print_settings' => $person->department,
            'filters' => [
                'mode' => $mode,
                'year' => $year,
                'from' => $from,
                'to' => $to,
            ],
            'available_years' => $availableYears,
        ]);
    }

    public function recordsReport($id)
    {
        $person = Personnel::with([
            'rank',
            'department',
            'subDepartment',
        ])->findOrFail($id);

        // Get all records with their attachments
        $records = PersonnelRecord::where('personnel_id', $person->id)
            ->with('attachments')
            ->get()
            ->map(function ($record) {
                return [
                    'id' => $record->id,
                    'record_type' => $record->record_type,
                    'description' => $record->description,
                    'attachments' => $record->attachments->map(function ($attachment) {
                        return [
                            'id' => $attachment->id,
                            'file_name' => $attachment->file_name,
                            'stored_name' => $attachment->stored_name,
                            'file_type' => $attachment->file_type,
                            'file_url' => route('personnel.attachment.content', $attachment->id),
                            'file_size' => $attachment->file_size,
                        ];
                    }),
                ];
            });

        return Inertia::render('dashboard/persons/RecordsReport', [
            'person' => [
                'id' => $person->id,
                'name' => $person->name,
                'police_number' => $person->police_number,
                'rank' => $person->rank?->title,
                'department' => $person->department?->name,
                'sub_department' => $person->subDepartment?->name,
            ],
            'records' => $records,
            'print_settings' => $person->department,
        ]);
    }

    public function profileReport($id)
    {
        $person = Personnel::with(['rank', 'department', 'subDepartment', 'governorate'])->findOrFail($id);

        // Calculate age and service years
        $birthDate = $person->birth_date ? \Illuminate\Support\Carbon::parse($person->birth_date) : null;
        $hireDate = $person->hire_date ? \Illuminate\Support\Carbon::parse($person->hire_date) : null;
        $today = now();

        $age = $birthDate ? $birthDate->diff($today) : null;
        $service = $hireDate ? $hireDate->diff($today) : null;

        return Inertia::render('dashboard/persons/ProfileReport', [
            'person' => [
                'id' => $person->id,
                'name' => $person->name,
                'rank' => $person->rank?->title,
                'police_number' => $person->police_number,
                'birth_date' => $birthDate ? $birthDate->format('Y/m/d') : null,
                'hire_date' => $hireDate ? $hireDate->format('Y/m/d') : null,
                'age_text' => $age ? "{$age->y} سنة و {$age->m} شهر و {$age->d} يوم" : '-',
                'service_text' => $service ? "{$service->y} سنة و {$service->m} شهر و {$service->d} يوم" : '-',

                // Job Info
                'assigned_work' => $person->assigned_work,
                'department' => $person->department?->name,
                'sub_department' => $person->subDepartment?->name,
                'batch_number' => $person->batch_number,
                'seniority_order' => $person->seniority_order,
                'seniority_graduation_year' => $person->seniority_graduation_year,
                'insurance_number' => $person->insurance_number,
                'job_notes' => $person->job_notes,

                // Personal Info
                'national_id' => $person->national_id,
                'mother_name' => $person->mother_name,
                'birth_place' => $person->birth_place,
                'governorate' => $person->governorate?->governate_name,
                'gender' => $person->gender == 'male' ? 'ذكر' : ($person->gender == 'female' ? 'أنثى' : '-'),
                'religion' => $person->religion == 'muslim' ? 'مسلم' : ($person->religion == 'christian' ? 'مسيحي' : '-'),
                'marital_status' => $person->marital_status == 'single' ? 'أعزب' : ($person->marital_status == 'married' ? 'متزوج' : ($person->marital_status == 'married_with_dependents' ? 'متزوج ويعول' : '-')),
                'children_count' => $person->children_count,
                'phone1' => $person->phone1,
                'phone2' => $person->phone2,
                'blood_type' => $person->blood_type,
                'detailed_address' => $person->detailed_address,
                'image' => $person->image,
                'license_expiry_date' => $person->license_expiry_date ? \Illuminate\Support\Carbon::parse($person->license_expiry_date)->format('Y/m/d') : null,
                'is_weapons_banned' => $this->checkWeaponsBan($id),
            ],
            'print_settings' => $person->department,
        ]);
    }


    /**
     * Helper to get field value (borrowed from LedgersController logic or similar)
     */
    private function getFieldValue($value, $type)
    {
        switch ($type) {
            case 'number':
                return $value->value_number;
            case 'date':
                return $value->value_date;
            case 'boolean':
                return $value->value_boolean ? 'نعم' : 'لا';
            default:
                return $value->value_string;
        }
    }

    public function edit($id)
    {
        $person = Personnel::with('rank', 'department', 'subDepartment', 'governorate')->findOrFail($id);
        $ranks = Rank::all();
        $governates = Governate::all();
        $departments = Department::with('subDepartments:id,name,department_id,parent_id', 'subDepartments.parent:id,name')->get();
        $defaultDepartment = Department::with('subDepartments:id,name,department_id,parent_id', 'subDepartments.parent:id,name')->where('default', true)->first();

        return Inertia::render('dashboard/persons/edit', [
            'person' => $person,
            'ranks' => $ranks,
            'governates' => $governates,
            'departments' => $departments,
            'defaultDepartment' => $defaultDepartment,
        ]);
    }

    public function update(Request $request, $id)
    {
        try {
            $person = Personnel::findOrFail($id);

            // Log the incoming request data for debugging
            Log::info('Personnel Update Request', [
                'id' => $id,
                'data' => $request->all()
            ]);

            $data = $request->validate([
                'name' => 'required|string|max:255',
                'police_number' => 'nullable|string|max:255',
                'rank_id' => 'nullable|exists:ranks,id',
                'department_id' => 'nullable|exists:departments,id',
                'sub_department_id' => 'nullable|exists:sub_departments,id',
                'governorate_id' => 'nullable|exists:governates,id',
                'birth_date' => 'nullable|date|before_or_equal:today',
                'hire_date' => 'nullable|date|before_or_equal:today',
                'last_promotion_date' => 'nullable|date',
                'last_decision_number' => 'nullable|string|max:255',
                'national_id' => 'nullable|string|max:255',
                'mother_name' => 'nullable|string|max:255',
                'birth_place' => 'nullable|string|max:255',
                'gender' => 'nullable|in:male,female',
                'religion' => 'nullable|in:muslim,christian',
                'marital_status' => 'nullable|in:single,married,married_with_dependents',
                'children_count' => 'nullable|integer|min:0',
                'phone1' => 'nullable|string|max:255',
                'phone2' => 'nullable|string|max:255',
                'blood_type' => 'nullable|string|max:10',
                'detailed_address' => 'nullable|string',
                'assigned_work' => 'nullable|string|max:255',
                'batch_number' => 'nullable|string|max:50',
                'insurance_number' => 'nullable|string|max:50',
                'image' => 'nullable|string',
                'id_card_image' => 'nullable|string',
                // Job related fields
                'officer_candidate_nominee' => 'nullable|boolean',
                'seniority_order' => 'nullable|string',
                'seniority_graduation_year' => 'nullable|string',
                'seniority_additional_field' => 'nullable|string',
                'confirmation_decision_date' => 'nullable|date',
                'first_extension' => 'nullable|boolean',
                'second_extension' => 'nullable|boolean',
                'confirmation_date_after_extension' => 'nullable|date',
                'military_trustees' => 'nullable|boolean',
                'trustees_appointment' => 'nullable|string',
                'trustees_batch_number' => 'nullable|string',
                'trustees_seniority_order' => 'nullable|string',
                'trustees_seniority_graduation_year' => 'nullable|string',
                'trustees_seniority_additional_field' => 'nullable|string',
                'trustees_confirmation_date' => 'nullable|date',
                'trustees_first_extension' => 'nullable|boolean',
                'trustees_second_extension' => 'nullable|boolean',
                'trustees_confirmation_after_extension' => 'nullable|date',
                'license_start_date' => 'nullable|date',
                'license_expiry_date' => 'nullable|date',
                'is_driver' => 'nullable|boolean',
                'job_notes' => 'nullable|string',
            ], [
                'name.required' => 'الاسم مطلوب',
                'birth_date.before_or_equal' => 'خطأ في التاريخ',
                'hire_date.before_or_equal' => 'خطأ في التاريخ',
            ]);

            // Handle image uploads
            if ($request->has('image')) {
                if ($request->image && strpos($request->image, 'data:image') === 0) {
                    $data['image'] = $this->storeBase64Image($request->image, 'personnel');
                } elseif (empty($request->image)) {
                    $data['image'] = null;
                }
            } else {
                unset($data['image']);
            }

            if ($request->has('id_card_image')) {
                if ($request->id_card_image && strpos($request->id_card_image, 'data:image') === 0) {
                    $data['id_card_image'] = $this->storeBase64Image($request->id_card_image, 'id-cards');
                } elseif (empty($request->id_card_image)) {
                    $data['id_card_image'] = null;
                }
            } else {
                unset($data['id_card_image']);
            }

            if ($request->has('license_image')) {
                if ($request->license_image && strpos($request->license_image, 'data:image') === 0) {
                    $data['license_image'] = $this->storeBase64Image($request->license_image, 'licenses');
                } elseif (empty($request->license_image)) {
                    $data['license_image'] = null;
                }
            } else {
                unset($data['license_image']);
            }

            // Auto-set is_driver if any license date is provided
            if (!empty($data['license_expiry_date']) || !empty($data['license_start_date'])) {
                $data['is_driver'] = true;
            }


            $person->update($data);


            event(new PersonnelUpdated($person, auth()->user()));

            return redirect()->route('persons.index')->with('success', 'تم تحديث بيانات الفرد بنجاح');
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Re-throw validation exception to be handled by Laravel/Inertia
            throw $e;
        } catch (\Exception $e) {
            Log::error('Personnel Update Error:', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            // Return back with error for Inertia
            return redirect()->back()->withErrors(['error' => 'حدث خطأ: ' . $e->getMessage()]);
        }
    }

    public function removeDriver($id)
    {
        try {
            $person = Personnel::findOrFail($id);
            $person->update([
                'is_driver' => false,
                'license_start_date' => null,
                'license_expiry_date' => null,
            ]);

            event(new PersonnelUpdated($person, auth()->user()));

            return response()->json(['success' => true, 'message' => 'تم إزالة الفرد من قائمة السائقين']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $person = Personnel::findOrFail($id);

            // Delete associated images if they exist
            if ($person->image && Storage::disk('public')->exists($person->image)) {
                Storage::disk('public')->delete($person->image);
            }
            if ($person->id_card_image && Storage::disk('public')->exists($person->id_card_image)) {
                Storage::disk('public')->delete($person->id_card_image);
            }

            $person->delete();

            event(new PersonnelDeleted($person, auth()->user()));

            return redirect()->route('persons.index')->with('success', 'تم حذف الفرد بنجاح');
        } catch (\Exception $e) {
            Log::error('Personnel Delete Error:', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            return redirect()->back()->with('error', 'حدث خطأ: ' . $e->getMessage());
        }
    }

    private function storeBase64Image($base64String, $folder)
    {
        if (strpos($base64String, 'data:image') === 0) {
            $image_parts = explode(';base64,', $base64String);
            $image_base64 = base64_decode($image_parts[1]);
            $filename = uniqid() . '.png';
            Storage::disk('public')->put($folder . '/' . $filename, $image_base64);
            return $folder . '/' . $filename;
        }
        return $base64String;
    }

    private function convertCamelToSnakeCase($array)
    {
        $result = [];
        foreach ($array as $key => $value) {
            $snakeKey = strtolower(preg_replace('/(?<!^)[A-Z]/', '_$0', $key));
            $result[$snakeKey] = $value;
        }
        return $result;
    }

    /**
     * Get all ledgers with entry counts for a specific person (sorted by entry count desc)
     */
    public function getPersonLedgerEntries(Request $request, $personId)
    {
        try {
            $mode = $request->input('mode', 'all');
            $year = (int) $request->input('year');
            $from = $request->input('from');
            $to = $request->input('to');
            $fromYear = $request->input('from_year');
            $toYear = $request->input('to_year');

            // Get all ledgers
            $query = \App\Models\LedgerDefinition::query();

            // Total count for participants field in cultural-parade-ledger
            $participantsFieldId = DB::table('ledger_fields')
                ->where('ledger_id', 'cultural-parade-ledger')
                ->where('key', 'participants')
                ->value('id');

            // Apply search filter
            $searchValue = '';
            if ($request->has('search')) {
                $search = $request->input('search');
                $searchValue = is_array($search) ? ($search['value'] ?? '') : $search;
            }

            if (!empty($searchValue)) {
                $query->where(function ($q) use ($searchValue) {
                    $q->where('name', 'LIKE', '%' . $searchValue . '%')
                        ->orWhere('description', 'LIKE', '%' . $searchValue . '%')
                        ->orWhere('category', 'LIKE', '%' . $searchValue . '%');
                });
            }

            $ledgers = $query->get()->map(function ($ledger) use ($personId, $participantsFieldId, $mode, $year, $from, $to, $fromYear, $toYear) {
                // Default count for standard ledgers (where person_id is a column)
                $entriesQuery = LedgerEntry::where('ledger_id', $ledger->id)
                    ->where('person_id', $personId);

                // Apply date filters
                $isSqlite = DB::connection() instanceof \Illuminate\Database\SQLiteConnection;
                if ($mode === 'year' && $year) {
                    if ($isSqlite) {
                        $entriesQuery->whereRaw("strftime('%Y', created_at) = ?", [(string)$year]);
                    } else {
                        $entriesQuery->whereYear('created_at', $year);
                    }
                } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                    if ($isSqlite) {
                        $entriesQuery->whereRaw("strftime('%Y', created_at) >= ?", [(string)$fromYear])
                                     ->whereRaw("strftime('%Y', created_at) <= ?", [(string)$toYear]);
                    } else {
                        $entriesQuery->whereRaw('YEAR(created_at) >= ?', [(int)$fromYear])
                                     ->whereRaw('YEAR(created_at) <= ?', [(int)$toYear]);
                    }
                } elseif ($mode === 'range' && $from && $to) {
                    $entriesQuery->whereDate('created_at', '>=', $from)
                                 ->whereDate('created_at', '<=', $to);
                }

                $count = $entriesQuery->count();

                // Special handling for cultural-parade-ledger (group participation)
                if ($ledger->id === 'cultural-parade-ledger' && $participantsFieldId) {
                    $groupQuery = DB::table('ledger_entry_values')
                        ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                        ->where('ledger_entry_values.field_id', $participantsFieldId)
                        ->where(function ($q) use ($personId) {
                            $q->whereJsonContains('ledger_entry_values.value_json', [['value' => (int) $personId]])
                                ->orWhereJsonContains('ledger_entry_values.value_json', [['value' => (string) $personId]]);
                        });

                    if ($mode === 'year' && $year) {
                        if ($isSqlite) {
                            $groupQuery->whereRaw("strftime('%Y', ledger_entries.created_at) = ?", [(string)$year]);
                        } else {
                            $groupQuery->whereYear('ledger_entries.created_at', $year);
                        }
                    } elseif ($mode === 'year_range' && $fromYear && $toYear) {
                        if ($isSqlite) {
                            $groupQuery->whereRaw("strftime('%Y', ledger_entries.created_at) >= ?", [(string)$fromYear])
                                       ->whereRaw("strftime('%Y', ledger_entries.created_at) <= ?", [(string)$toYear]);
                        } else {
                            $groupQuery->whereRaw('YEAR(ledger_entries.created_at) >= ?', [(int)$fromYear])
                                       ->whereRaw('YEAR(ledger_entries.created_at) <= ?', [(int)$toYear]);
                        }
                    } elseif ($mode === 'range' && $from && $to) {
                        $groupQuery->whereDate('ledger_entries.created_at', '>=', $from)
                                   ->whereDate('ledger_entries.created_at', '<=', $to);
                    }

                    $count += $groupQuery->count();
                }

                return [
                    'id' => $ledger->id,
                    'ledger_name' => $ledger->name,
                    'ledger_id' => $ledger->id,
                    'description' => $ledger->description,
                    'category' => $ledger->category,
                    'entries_count' => $count,
                    'created_at' => $ledger->created_at?->format('Y-m-d'),
                ];
            });

            // Filter out if requested
            if ($request->boolean('only_with_records')) {
                $ledgers = $ledgers->filter(fn($l) => $l['entries_count'] > 0);
            }

            // Sort by count descending
            $ledgers = $ledgers->sortByDesc('entries_count')->values();

            $totalRecords = $ledgers->count();

            // Pagination
            $start = $request->input('start', 0);
            $length = $request->input('length', 10);
            $pagedData = $ledgers->slice($start, $length)->values();

            // Total entries count across all ledgers
            $totalEntriesCount = $ledgers->sum('entries_count');

            return response()->json([
                'draw' => $request->input('draw', 1),
                'data' => $pagedData,
                'recordsTotal' => $totalRecords,
                'recordsFiltered' => $totalRecords,
                'totalEntriesCount' => $totalEntriesCount,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'draw' => $request->input('draw', 1),
                'data' => [],
                'recordsTotal' => 0,
                'recordsFiltered' => 0,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Get formatted field value based on type
     */
    private function getFormattedFieldValue($value, $type)
    {
        // Try to get value based on field type
        switch ($type) {
            case 'number':
                $result = $value->value_number;
                break;
            case 'date':
                $result = $value->value_date ? $value->value_date->format('Y-m-d') : null;
                break;
            case 'boolean':
                return $value->value_boolean ? 'نعم' : 'لا';
            case 'text':
            case 'textarea':
            case 'select':
            case 'personnelSearch':
            case 'string':
            default:
                $result = $value->value_string;
                break;
        }

        // Fallback: if the expected column is empty, try other columns
        if (empty($result) && $result !== 0 && $result !== '0') {
            // Try all value columns as fallback
            $result = $value->value_string
                ?? $value->value_number
                ?? $value->value_date
                ?? $value->value_json
                ?? null;
        }

        if ($result instanceof Carbon) {
            return $result->format('Y-m-d');
        }

        return $result;
    }

    /**
     * Get all records for a specific person
     */
    public function getPersonRecords($personId)
    {
        try {
            $records = PersonnelRecord::with('attachments')
                ->where('personnel_id', $personId)
                ->get()
                ->map(function ($record) {
                    return [
                        'id' => $record->id,
                        'record_type' => $record->record_type,
                        'description' => $record->description,
                        'attachments' => $record->attachments->map(function ($att) {
                            return [
                                'id' => $att->id,
                                'file_name' => $att->file_name,
                                'original_name' => $att->original_name,
                                'mime_type' => $att->mime_type,
                                'created_at' => $att->created_at?->format('Y-m-d'),
                            ];
                        }),
                        'created_at' => $record->created_at?->format('Y-m-d'),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $records,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching records: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get attachment counts per record type for a specific person
     */
    public function getPersonRecordCounts($personId)
    {
        try {
            $records = PersonnelRecord::with('attachments')
                ->where('personnel_id', $personId)
                ->get();

            // Group by record_type and count attachments
            $counts = [];
            foreach ($records as $record) {
                $type = $record->record_type;
                if (!isset($counts[$type])) {
                    $counts[$type] = 0;
                }
                $counts[$type] += $record->attachments->count();
            }

            return response()->json([
                'success' => true,
                'data' => $counts,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching record counts: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportPdf(Request $request)
    {
        $requestedDeptId = $request->input('department_id');
        $defaultDept = Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $filterDeptId = $requestedDeptId ?: $defaultDeptId;

        $query = Personnel::query();
        if ($filterDeptId) {
            $query->where('department_id', $filterDeptId);
        }

        // Apply filters
        if ($request->filled('name')) {
            $query->whereRaw("personnel.name REGEXP ?", [\App\Helpers\ArabicHelper::getRegexPattern($request->input('name'))]);
        }
        if ($request->filled('police_number')) {
            $query->where('personnel.police_number', 'like', '%' . $request->input('police_number') . '%');
        }
        if ($request->filled('rank_id')) {
            $query->where('rank_id', $request->input('rank_id'));
        }
        if ($request->filled('sub_department_id')) {
            $query->where('sub_department_id', $request->input('sub_department_id'));
        }
        if ($request->filled('department_id')) {
            $query->where('department_id', $request->input('department_id'));
        }
        if ($request->filled('governorate_id')) {
            $query->where('governorate_id', $request->input('governorate_id'));
        }
        if ($request->filled('search')) {
            $searchTerm = $request->input('search');
            if (is_array($searchTerm)) {
                $searchTerm = $searchTerm['value'] ?? '';
            }
            if (!empty($searchTerm)) {
                $query->where(function ($q) use ($searchTerm) {
                    $q->where('name', 'like', '%' . $searchTerm . '%')
                        ->orWhere('police_number', 'like', '%' . $searchTerm . '%')
                        ->orWhereHas('rank', function ($query) use ($searchTerm) {
                            $query->where('title', 'like', '%' . $searchTerm . '%');
                        })
                        ->orWhereHas('subDepartment', function ($query) use ($searchTerm) {
                            $query->where('name', 'like', '%' . $searchTerm . '%');
                        })
                        ->orWhereHas('governorate', function ($query) use ($searchTerm) {
                            $query->where('governate_name', 'like', '%' . $searchTerm . '%');
                        });
                });
            }
        }

        if ($request->filled('order_by_rank') && $request->input('order_by_rank') == 'true') {
            $query->orderBy('rank_id', 'asc')->orderBy('police_number', 'asc');
        } else {
            // Default sort could be id or whatever
            $query->orderBy('id', 'asc');
        }

        $query->with('rank', 'subDepartment', 'department', 'governorate');

        $personnel = $query->get()->map(function ($person) {
            return [
                'id' => $person->id,
                'name' => $person->name,
                'police_number' => $person->police_number,
                'rank' => $person->rank?->title,
                'department' => $person->department?->name,
                'sub_department' => $person->subDepartment?->name,
                'governorate' => $person->governorate?->governate_name,
                'birth_date' => $person->birth_date?->format('Y-m-d'),
                'hire_date' => $person->hire_date?->format('Y-m-d'),
            ];
        });

        return Inertia::render('dashboard/persons/PersonnelExportPdf', [
            'personnel' => $personnel,
            'filters' => $request->only(['rank_id', 'sub_department_id', 'department_id', 'governorate_id', 'search', 'name', 'police_number']),
            'print_settings' => Department::find($filterDeptId),
        ]);
    }

    public function exportCustomPdf(Request $request)
    {
        $request->validate([
            'person_ids' => 'required|array|min:1',
            'person_ids.*' => 'exists:personnel,id',
            'custom_title' => 'nullable|string|max:255',
            'sheet_name' => 'nullable|string|max:255',
        ]);

        $personnel = Personnel::whereIn('id', $request->input('person_ids'))
            ->with('rank', 'subDepartment', 'department', 'governorate')
            ->get()
            ->map(function ($person) {
                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'police_number' => $person->police_number,
                    'rank' => $person->rank?->title,
                    'department' => $person->department?->name,
                    'sub_department' => $person->subDepartment?->name,
                    'governorate' => $person->governorate?->governate_name,
                    'birth_date' => $person->birth_date?->format('Y-m-d'),
                    'hire_date' => $person->hire_date?->format('Y-m-d'),
                ];
            });

        $departmentId = Personnel::whereIn('id', $request->input('person_ids'))->value('department_id');
        $department = $departmentId ? Department::find($departmentId) : Department::where('default', true)->first();

        return Inertia::render('dashboard/persons/PersonnelExportPdf', [
            'personnel' => $personnel,
            'filters' => [],
            'custom_title' => $request->input('custom_title', 'قائمة الأفراد'),
            'sheet_name' => $request->input('sheet_name', ''),
            'print_settings' => $department,
        ]);
    }

    public function getAttachmentContent($id, AttachmentService $attachmentService)
    {
        $attachment = PersonnelRecordAttachment::findOrFail($id);

        $content = $attachmentService->retrieveFile(
            $attachment->storage_path,
            $attachment->is_compressed ? 'true' : 'false',
            $attachment->file_type
        );

        if ($content === false) {
            abort(404);
        }

        return response($content)
            ->header('Content-Type', $attachment->file_type);
    }
    /**
     * Get cultural parade participation for a specific person
     */
    public function getCulturalParadeParticipation(Request $request, $id)
    {
        try {
            $person = Personnel::findOrFail($id);

            // 1. Get entries from individual cultural parade ledger
            $individualEntries = LedgerEntry::where('person_id', $id)
                ->where('ledger_id', 'person-cultural-parade-ledger')
                ->with(['values.field'])
                ->get()
                ->map(function (LedgerEntry $entry) {
                    $vals = $entry->getFormattedValues();
                    return [
                        'type' => 'individual',
                        'date' => $vals['التاريخ'] ?? $entry->created_at->format('Y-m-d'),
                        'topic' => $vals['موضوع الطابور'] ?? '-',
                        'notes' => $vals['ملاحظات'] ?? '-',
                        'source' => 'سجل فردي',
                        'id' => $entry->id,
                    ];
                });

            // 2. Get entries from group cultural parade ledger where this person is a participant
            $participantsFieldId = DB::table('ledger_fields')
                ->where('ledger_id', 'cultural-parade-ledger')
                ->where('key', 'participants')
                ->value('id');

            $groupEntries = collect();
            if ($participantsFieldId) {
                // Search for the person ID in the JSON array of participants
                // The structure is usually like: [{"value": 123, "label": "..."}]
                $entryIds = DB::table('ledger_entry_values')
                    ->where('field_id', $participantsFieldId)
                    ->where(function ($q) use ($id) {
                        $q->whereJsonContains('value_json', [['value' => (int) $id]])
                            ->orWhereJsonContains('value_json', [['value' => (string) $id]]);
                    })
                    ->pluck('entry_id');

                $groupEntries = LedgerEntry::whereIn('id', $entryIds)
                    ->with(['values.field'])
                    ->get()
                    ->map(function (LedgerEntry $entry) {
                        $vals = $entry->getFormattedValues();
                        return [
                            'type' => 'group',
                            'date' => $vals['التاريخ'] ?? $entry->created_at->format('Y-m-d'),
                            'topic' => $vals['موضوع الطابور'] ?? '-',
                            'notes' => 'مشاركة جماعية: ' . ($vals['ملاحظات'] ?? '-'),
                            'source' => 'الطابور العام',
                            'id' => $entry->id,
                        ];
                    });
            }

            // Combine and sort by date descending
            $allParticipations = $individualEntries->concat($groupEntries)
                ->sortByDesc('date')
                ->values();

            return response()->json([
                'success' => true,
                'data' => $allParticipations,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ: ' . $e->getMessage(),
            ], 500);
        }
    }
    private function checkWeaponsBan($personnelId)
    {
        $today = now()->format('Y-m-d');
        $f = function ($l, $k) {
            return DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0;
        };

        $fields = [
            'banMed' => $f('weapons-ban-medical-ledger', 'liftDate'),
            'banCrim' => $f('weapons-ban-criminal-ledger', 'liftDate'),
            'banPol' => $f('weapons-ban-political-ledger', 'liftDate'),
        ];

        return DB::table('ledger_entries as le')
            ->where('le.person_id', $personnelId)
            ->where(function ($q) use ($fields, $today) {
                $q->where(function ($q2) use ($fields, $today) {
                    $q2->where('le.ledger_id', 'weapons-ban-medical-ledger')
                        ->whereNotExists(function ($q3) use ($fields, $today) {
                            $q3->select(DB::raw(1))
                                ->from('ledger_entry_values as v')
                                ->whereColumn('v.entry_id', 'le.id')
                                ->where('v.field_id', $fields['banMed'])
                                ->where('v.value_date', '<=', $today)
                                ->whereNotNull('v.value_date');
                        });
                })->orWhere(function ($q2) use ($fields, $today) {
                    $q2->where('le.ledger_id', 'weapons-ban-criminal-ledger')
                        ->whereNotExists(function ($q3) use ($fields, $today) {
                            $q3->select(DB::raw(1))
                                ->from('ledger_entry_values as v')
                                ->whereColumn('v.entry_id', 'le.id')
                                ->where('v.field_id', $fields['banCrim'])
                                ->where('v.value_date', '<=', $today)
                                ->whereNotNull('v.value_date');
                        });
                })->orWhere(function ($q2) use ($fields, $today) {
                    $q2->where('le.ledger_id', 'weapons-ban-political-ledger')
                        ->whereNotExists(function ($q3) use ($fields, $today) {
                            $q3->select(DB::raw(1))
                                ->from('ledger_entry_values as v')
                                ->whereColumn('v.entry_id', 'le.id')
                                ->where('v.field_id', $fields['banPol'])
                                ->where('v.value_date', '<=', $today)
                                ->whereNotNull('v.value_date');
                        });
                });
            })
            ->exists();
    }
}
