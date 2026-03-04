<?php

namespace App\Helpers;

use App\Models\LedgerEntry;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PersonnelHelper
{
    private static $fieldCache = null;

    /**
     * Get current status of a personnel based on ledger entries
     */
    public static function getCurrentStatus($personnelId)
    {
        $today = Carbon::today()->format('Y-m-d');
        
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
                    case 'فرقة تخصصية': $targetUrl = route('teams.index') . '?tab=teams'; break;
                    default: $targetUrl = route('ledgers.view', ['id' => $ledgerId]);
                }

                return [
                    'label' => $config['type'],
                    'color' => $config['color'],
                    'until' => $result->to_date,
                    'ledger_id' => $ledgerId,
                    'target_url' => $targetUrl
                ];
            }
        }

        return [
            'label' => 'في العمل',
            'color' => 'slate',
            'ledger_id' => null,
            'target_url' => null
        ];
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
            ['id' => 'internal-delegation-ledger', 'type' => 'ندب داخلي', 'color' => 'blue', 'from' => 'departureDate', 'to' => 'returnDate'],
            ['id' => 'external-delegation-ledger', 'type' => 'ندب خارجي', 'color' => 'blue', 'from' => 'departureDate', 'to' => 'returnDate'],
            ['id' => 'foreign-ministry-secondment-ledger', 'type' => 'إعارة خارجية', 'color' => 'blue', 'from' => 'secondmentStartDate', 'to' => 'secondmentEndDate'],

            // Vacations
            ['id' => 'annual-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'emergency-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'sick-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'fromDate', 'to' => 'toDate'],
            ['id' => 'special-leave-ledger', 'type' => 'أجازة', 'color' => 'red', 'from' => 'durationFrom', 'to' => 'durationTo'],
            
            // Courses/Teams (Highest priority in this category)
            ['id' => 'promotion-training-groups-ledger', 'type' => 'فرقة', 'color' => 'blue', 'from' => 'startDate', 'to' => 'endDate', 'result' => 'result'],
            ['id' => 'specialized-training-courses-ledger', 'type' => 'فرقة تخصصية', 'color' => 'blue', 'from' => 'courseStartDate', 'to' => 'courseStartDate'], // Some don't have end date in seeder
            ['id' => 'educational-teams-assistants-ledger', 'type' => 'فرقة', 'color' => 'blue', 'from' => 'durationFrom', 'to' => 'durationTo'],
            ['id' => 'educational-teams-officers-ledger', 'type' => 'فرقة', 'color' => 'blue', 'from' => 'durationFrom', 'to' => 'durationTo'],
            ['id' => 'educational-teams-soldiers-ledger', 'type' => 'فرقة', 'color' => 'blue', 'from' => 'durationFrom', 'to' => 'durationTo'],
            
            // Missions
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
