<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $role = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $permissions = Permission::all();
        $role->syncPermissions($permissions);

        $department = Department::where('default', true)->first() ?? Department::first();

        $user = User::firstOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'مدير النظام',
                'password' => Hash::make('password'),
                'department' => $department?->name ?? 'الرئيسية',
                'status' => 'active',
            ]
        );

        $user->syncRoles([$role]);

        if (isset($this->command)) {
            $this->command->info('Admin user created successfully! Email: admin@admin.com, Password: password');
        }
    }
}
