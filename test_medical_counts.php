<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LedgerEntry;
use App\Models\LedgerField;
use App\Models\Department;
use Illuminate\Support\Facades\DB;

$today = date('Y-m-d');
$dept = Department::where('default', true)->first();
$deptId = $dept ? $dept->id : null;

$ledgerId = 'medical-decisions-ledger';
$renewalField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'renewalDate')->first();

$query = LedgerEntry::where('ledger_id', $ledgerId)->whereNotNull('person_id');
if ($deptId) {
    $query->whereHas('person', function($q) use ($deptId) {
        $q->where('department_id', $deptId);
    });
}

$latestIds = (clone $query)->select(DB::raw('MAX(id) as max_id'))
    ->groupBy('person_id')
    ->pluck('max_id');

$entries = LedgerEntry::whereIn('id', $latestIds)->with(['person', 'values.field'])->get();

$active = 0;
$archive = 0;

echo "Report Logic Check:\n";
echo "Today: $today\n";
echo "Total Latest Entries: " . $entries->count() . "\n";

foreach ($entries as $e) {
    $isArchived = $e->is_archived;
    $renewalVal = $e->values->firstWhere('field_id', $renewalField?->id);
    $renewalDate = $renewalVal ? $renewalVal->value_date : null;
    
    $reason = "";
    if ($isArchived) {
        $reason = "Manually Archived";
    } else {
        if ($renewalDate && $renewalDate->format('Y-m-d') < $today) {
            $isArchived = true;
            $reason = "Expired (Limit: " . $renewalDate->format('Y-m-d') . ")";
        } else {
            $reason = "Active (Renewal: " . ($renewalDate ? $renewalDate->format('Y-m-d') : "NULL") . ")";
        }
    }
    
    if ($isArchived) $archive++; else $active++;
    
    // Optional: print candidates for active
    // if (!$isArchived) echo "Person: " . $e->person->name . " - " . $reason . "\n";
}

echo "\nCalculated Active: $active\n";
echo "Calculated Archive: $archive\n";

$totalInLedger = (clone $query)->count();
echo "Total Rows in Ledger (including history): $totalInLedger\n";
