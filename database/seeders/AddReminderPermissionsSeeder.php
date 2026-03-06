<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AddReminderPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Define new reminder permissions
        $permissions = [
            'view-reminders' => 'عرض التنبيهات والمتابعة',
            'add-reminders' => 'إضافة تنبيهات جديدة',
            'edit-reminders' => 'تعديل التنبيهات',
            'delete-reminders' => 'حذف التنبيهات',
            'toggle-reminders' => 'تفعيل/تعطيل التنبيهات',
        ];

        // Create permissions
        foreach ($permissions as $name => $displayName) {
            Permission::updateOrCreate(
                ['name' => $name, 'guard_name' => 'web'],
                ['display_name' => $displayName]
            );
        }

        // Assign all to Officer
        $officerRole = Role::where('name', 'officer')->first();
        if ($officerRole) {
            $officerRole->givePermissionTo(array_keys($permissions));
        }

        // Assign view-only to Soldier
        $soldierRole = Role::where('name', 'soldier')->first();
        if ($soldierRole) {
            $soldierRole->givePermissionTo(['view-reminders']);
        }

        $this->command->info('Reminder permissions added successfully!');
    }
}
