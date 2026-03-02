<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

// Ensure the permission exists
Permission::firstOrCreate(['name' => 'view-cultural-parade', 'guard_name' => 'web']);

// Give permission to all roles
Role::all()->each(function($role) {
    if (!$role->hasPermissionTo('view-cultural-parade')) {
        $role->givePermissionTo('view-cultural-parade');
        echo "Granted permission to role: {$role->name}\n";
    } else {
        echo "Role {$role->name} already has the permission\n";
    }
});

// Clear cache
app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();
echo "Cache cleared.\n";
