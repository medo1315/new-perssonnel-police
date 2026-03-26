<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AddRestPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'view-rests' => 'عرض الراحات',
            'add-rests' => 'إضافة راحات',
            'edit-rests' => 'تعديل الراحات',
            'delete-rests' => 'حذف الراحات',
        ];

        foreach ($permissions as $name => $displayName) {
            Permission::updateOrCreate(
                ['name' => $name, 'guard_name' => 'web'],
                ['display_name' => $displayName]
            );
        }

        $officerRole = Role::where('name', 'officer')->first();
        if ($officerRole) {
            $officerRole->givePermissionTo(array_keys($permissions));
        }

        $soldierRole = Role::where('name', 'soldier')->first();
        if ($soldierRole) {
            $soldierRole->givePermissionTo(['view-rests']);
        }

        $this->command->info('Rest permissions added successfully!');
    }
}
