<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$today = date('Y-m-d');
$f = function ($l, $k) { return \DB::table('ledger_fields')->where('ledger_id', $l)->where('key', $k)->value('id') ?? 0; };
$fields = [
    'annual' => [$f('annual-leave-ledger', 'fromDate'), $f('annual-leave-ledger', 'toDate'), 'annual-leave-ledger'],
    'emergency' => [$f('emergency-leave-ledger', 'fromDate'), $f('emergency-leave-ledger', 'toDate'), 'emergency-leave-ledger'],
    'sick' => [$f('sick-leave-ledger', 'fromDate'), $f('sick-leave-ledger', 'toDate'), 'sick-leave-ledger'],
    'special' => [$f('special-leave-ledger', 'durationFrom'), $f('special-leave-ledger', 'durationTo'), 'special-leave-ledger'],
    'hajj' => [$f('hajj-umrah-ledger', 'departureDate'), $f('hajj-umrah-ledger', 'returnDate'), 'hajj-umrah-ledger'],
];

foreach($fields as $k => $info) {
    list($fId, $tId, $lId) = $info;
    $count = \App\Models\Personnel::whereRaw("EXISTS (SELECT 1 FROM ledger_entries le JOIN ledger_entry_values v1 ON le.id = v1.entry_id JOIN ledger_entry_values v2 ON le.id = v2.entry_id WHERE le.person_id = personnel.id AND le.is_archived = false AND le.ledger_id = '$lId' AND v1.field_id = $fId AND v2.field_id = $tId AND DATE(v1.value_date) <= '$today' AND (v2.value_date IS NULL OR DATE(v2.value_date) >= '$today'))")->count();
    echo "$k: $count\n";
}
