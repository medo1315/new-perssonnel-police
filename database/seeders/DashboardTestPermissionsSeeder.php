<?php

namespace Database\Seeders;

use App\Support\DashboardTestPermissions;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DashboardTestPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (DashboardTestPermissions::definitions() as $definition) {
            Permission::updateOrCreate(
                [
                    'name' => $definition['permission'],
                    'guard_name' => 'web',
                ],
                [
                    'display_name' => $definition['label'],
                ]
            );
        }

        $roles = Role::with('permissions')->get();

        foreach ($roles as $role) {
            $permissionsToAttach = [];

            if ($role->name === 'officer') {
                $permissionsToAttach = DashboardTestPermissions::allPermissionNames();
            } else {
                foreach (DashboardTestPermissions::definitions() as $definition) {
                    if ($role->hasPermissionTo($definition['legacy_permission'])) {
                        $permissionsToAttach[] = $definition['permission'];
                    }
                }
            }

            if (!empty($permissionsToAttach)) {
                $role->syncPermissions(array_values(array_unique(array_merge(
                    $role->permissions->pluck('name')->all(),
                    $permissionsToAttach,
                ))));
            }
        }

        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $this->command->info('DashboardTest permissions created/backfilled successfully!');
    }
}
