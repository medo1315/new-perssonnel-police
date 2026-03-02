<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Department;
use App\Models\SubDepartment;
use App\Models\Governate;

// 1. Ensure the main entity exists
$dept = Department::firstOrCreate(['name' => 'الإدارة العامة لتدريب قوات الامن']);
echo "MAIN_DEPT_ID: " . $dept->id . "\n";

// 2. Clear existing sub-departments (or at least know them)
$subs = SubDepartment::where('department_id', $dept->id)->get();
echo "EXISTING_SUBS_COUNT: " . $subs->count() . "\n";

// 3. List governates for matching
$govs = Governate::all();
foreach ($govs as $g) {
    echo "GOV: " . $g->id . " | " . $g->governate_name . "\n";
}
