<?php
use App\Models\Rank;
use App\Models\Personnel;
use App\Models\Department;
use App\Models\SubDepartment;
use Illuminate\Support\Facades\Schema;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "--- Ranks ---\n";
try {
    foreach(Rank::all() as $r) {
        echo $r->id . ": " . $r->name . "\n";
    }
} catch(\Exception $e) { echo "Error Ranks: " . $e->getMessage() . "\n"; }

echo "\n--- Departments ---\n";
try {
    foreach(Department::all() as $d) {
        echo $d->id . ": " . $d->name . "\n";
    }
} catch(\Exception $e) { echo "Error Depts: " . $e->getMessage() . "\n"; }

echo "\n--- SubDepartments ---\n";
try {
    foreach(SubDepartment::all() as $s) {
        echo $s->id . ": " . $s->name . " (Dept: " . $s->department_id . ")\n";
    }
} catch(\Exception $e) { echo "Error SubDepts: " . $e->getMessage() . "\n"; }

echo "\n--- Personnel Schema ---\n";
$columns = Schema::getColumnListing('personnel');
foreach($columns as $c) {
    echo $c . "\n";
}
