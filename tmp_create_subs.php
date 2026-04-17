<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\SubDepartment;

$parent = SubDepartment::find(29);
if ($parent) {
    SubDepartment::create([
        'name' => 'وكلاء القسم الأول',
        'parent_id' => 29,
        'department_id' => $parent->department_id
    ]);
    SubDepartment::create([
        'name' => 'وكلاء القسم الثاني',
        'parent_id' => 29,
        'department_id' => $parent->department_id
    ]);
    echo "Sub-sub-departments created successfully.\n";
} else {
    echo "Parent sub-department not found.\n";
}
