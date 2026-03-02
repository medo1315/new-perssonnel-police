<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$fp = fopen('lookups_dump.txt', 'w');
fwrite($fp, "RANKS:\n");
foreach(App\Models\Rank::all() as $r) {
    fwrite($fp, $r->name . "\n");
}
fwrite($fp, "\nDEPTS:\n");
foreach(App\Models\Department::all() as $d) {
    fwrite($fp, $d->name . "\n");
}
fwrite($fp, "\nSUB_DEPTS:\n");
foreach(App\Models\SubDepartment::all() as $s) {
    fwrite($fp, "SUB: " . $s->name . " (Parent: " . $s->department_id . ")\n");
}
fclose($fp);
