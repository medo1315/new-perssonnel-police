<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerEntry;
use App\Models\LedgerField;
use App\Models\Department;
use App\Models\LedgerDefinition;
use Illuminate\Support\Facades\DB;

$ledgerId = 'medical-decisions-ledger';
$ledger = LedgerDefinition::with(['fields'])->findOrFail($ledgerId);
$renewalField = $ledger->fields->where('key', 'renewalDate')->first();
$today = date('Y-m-d');

$defaultDept = Department::where('default', true)->first();
$defaultDeptId = $defaultDept ? $defaultDept->id : null;

$latestEntryIdsQuery = LedgerEntry::where('ledger_id', $ledgerId)->whereNotNull('person_id');
if ($defaultDeptId) {
    $latestEntryIdsQuery->whereHas('person', function($q) use ($defaultDeptId) {
        $q->where('department_id', $defaultDeptId);
    });
}
$latestEntryIds = $latestEntryIdsQuery->select(DB::raw('MAX(id) as max_id'))->groupBy('person_id')->pluck('max_id');

$allEntries = LedgerEntry::whereIn('id', $latestEntryIds)->with(['person', 'values.field'])->get()->map(function($entry) use ($ledger, $today, $renewalField) {
    $data = ['id' => $entry->id, 'person_id' => $entry->person_id];
    foreach ($ledger->fields as $field) {
        $value = $entry->values->firstWhere('field_id', $field->id);
        if ($value) {
            if ($field->type === 'date') $data[$field->key] = $value->value_date ? $value->value_date->format('Y-m-d') : null;
            else $data[$field->key] = $value->value_string;
        }
    }
    
    // Logic from controller
    if (empty($data['lastDecisionDate']) && !empty($data['announcementDate'])) $data['lastDecisionDate'] = $data['announcementDate'];
    if (empty($data['decisionDuration'])) $data['decisionDuration'] = 6;
    if (empty($data['renewalDate']) && !empty($data['lastDecisionDate']) && !empty($data['decisionDuration'])) {
        try {
            $startDate = new \DateTime($data['lastDecisionDate']);
            $duration = (int)$data['decisionDuration'];
            $startDate->modify("+{$duration} months");
            $data['renewalDate'] = $startDate->format('Y-m-d');
        } catch (\Exception $e) {}
    }

    $effectiveArchived = $entry->is_archived;
    if (!$effectiveArchived && !empty($data['renewalDate'])) {
        if ($data['renewalDate'] < $today) $effectiveArchived = true;
    }
    $data['is_archived_actual'] = $effectiveArchived;
    return $data;
});

echo "Report Person-Based Counts:\n";
echo "Active: " . $allEntries->where('is_archived_actual', false)->count() . "\n";
echo "Archive: " . $allEntries->where('is_archived_actual', true)->count() . "\n";
echo "Total People: " . $allEntries->count() . "\n";

echo "\nRaw Ledger Counts (All Entries):\n";
echo "Active (is_archived=0): " . LedgerEntry::where('ledger_id', $ledgerId)->where('is_archived', false)->count() . "\n";
echo "Archive (is_archived=1): " . LedgerEntry::where('ledger_id', $ledgerId)->where('is_archived', true)->count() . "\n";
