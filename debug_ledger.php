<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$date = date('Y-m-d', strtotime('+1 day'));
$l = 'sick-leave-ledger';

$fF = DB::table('ledger_fields')->where('ledger_id', $l)->where('key', 'fromDate')->value('id');
$fT = DB::table('ledger_fields')->where('ledger_id', $l)->where('key', 'toDate')->value('id');

$es = DB::table('ledger_entries')->where('ledger_id', $l)->get();
$count = 0;
foreach($es as $e) {
    $vs = DB::table('ledger_entry_values')->where('entry_id', $e->id)->get();
    $f = $vs->where('field_id', $fF)->first()->value_date ?? null;
    $t = $vs->where('field_id', $fT)->first()->value_date ?? null;
    if($f && $f <= $date && (!$t || $t >= $date)) {
        $count++;
    }
}

echo "Sick for Tomorrow ($date): $count\n";

$l2 = 'disease-reporting-ledger';
$fF2 = DB::table('ledger_fields')->where('ledger_id', $l2)->where('key', 'diseaseReportingDate')->value('id');
$fT2 = DB::table('ledger_fields')->where('ledger_id', $l2)->where('key', 'returnToWorkDate')->value('id');

$es2 = DB::table('ledger_entries')->where('ledger_id', $l2)->get();
$count2 = 0;
foreach($es2 as $e) {
    $vs = DB::table('ledger_entry_values')->where('entry_id', $e->id)->get();
    $f = $vs->where('field_id', $fF2)->first()->value_date ?? null;
    $t = $vs->where('field_id', $fT2)->first()->value_date ?? null;
    if($f && $f <= $date && (!$t || $t >= $date)) {
        $count2++;
    }
}

echo "Disease for Tomorrow ($date): $count2\n";
