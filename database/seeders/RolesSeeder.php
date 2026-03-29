<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Define all permissions with display names
        $permissions = [
            // Dashboard & Overview
            'view-dashboard' => 'عرض لوحة التحكم',
            'view-rank-overview' => 'عرض إحصائيات الرتب',
            'view-department-overview' => 'عرض إحصائيات الإدارات',
            'manage-ranks' => 'إدارة الرتب',
            'manage-departments' => 'إدارة الإدارات',
            
            // Personnel Management
            'add-personnel' => 'إضافة فرد',
            'view-personnel' => 'عرض قائمة الأفراد',
            'edit-personnel' => 'تعديل بيانات فرد',
            'delete-personnel' => 'حذف فرد',
            'view-personnel-details' => 'عرض تفاصيل الفرد',
            'search-personnel' => 'البحث عن الأفراد',
            
            // Person Records
            'view-person-records' => 'عرض سجلات الفرد',
            'add-person-records' => 'إضافة سجلات للفرد',
            'edit-person-records' => 'تعديل سجلات الفرد',
            'delete-person-records' => 'حذف سجلات الفرد',
            'view-attachments' => 'عرض المرفقات',
            'download-attachments' => 'تحميل المرفقات',
            'delete-attachments' => 'حذف المرفقات',
            
            // Ledgers
            'view-ledgers' => 'عرض الدفاتر',
            'view-ledger-entries' => 'عرض قيود الدفاتر',
            'add-ledger-entries' => 'إضافة قيود للدفاتر',
            'edit-ledger-entries' => 'تعديل قيود الدفاتر',
            'delete-ledger-entries' => 'حذف قيود الدفاتر',
            
            // Reports
            'view-reports' => 'عرض التقارير',
            'generate-reports' => 'إنشاء التقارير',
            'print-reports' => 'طباعة التقارير',
            'export-data' => 'تصدير البيانات',
            
            // Activity Logs
            'view-activity-logs' => 'عرض سجلات النشاط',
            'filter-activity-logs' => 'تصفية سجلات النشاط',
            
            // User Management
            'view-users' => 'عرض المستخدمين',
            'add-users' => 'إضافة مستخدمين',
            'edit-users' => 'تعديل مستخدمين',
            'delete-users' => 'حذف مستخدمين',
            'toggle-user-status' => 'تغيير حالة المستخدم',
            
            // Roles & Permissions
            'view-roles' => 'عرض الأدوار',
            'add-roles' => 'إضافة أدوار',
            'edit-roles' => 'تعديل أدوار',
            'delete-roles' => 'حذف أدوار',
            'assign-permissions' => 'تعيين الصلاحيات',
            
            // System
            'system-settings' => 'إعدادات النظام',
            'manage-backup' => 'إدارة النسخ الاحتياطي',

            // Notifications
            'view-notifications' => 'عرض الإشعارات',
            'manage-notifications' => 'إدارة الإشعارات',
            'manage-notification-settings' => 'التحكم في إعدادات الإشعارات',

            // Vacations Management
            'view-vacations' => 'عرض الإجازات',
            'add-vacations' => 'إضافة إجازات',
            'edit-vacations' => 'تعديل الإجازات',
            'delete-vacations' => 'حذف الإجازات',
            'approve-vacations' => 'الموافقة على الإجازات',

            // Rests Management
            'view-rests' => 'عرض الراحات',
            'add-rests' => 'إضافة راحات',
            'edit-rests' => 'تعديل الراحات',
            'delete-rests' => 'حذف الراحات',

            // Absences Management
            'view-absences' => 'عرض الغياب',
            'add-absences' => 'إضافة غياب',
            'edit-absences' => 'تعديل الغياب',
            'delete-absences' => 'حذف الغياب',

            // Missions Management
            'view-missions' => 'عرض المأموريات',
            'add-missions' => 'إضافة مأموريات',
            'edit-missions' => 'تعديل المأموريات',
            'delete-missions' => 'حذف المأموريات',
            'manage-missions' => 'إدارة المأموريات',

            // Secondments Management
            'view-secondments' => 'عرض الندب والإعارات',
            'add-secondments' => 'إضافة ندب وإعارات',
            'edit-secondments' => 'تعديل الندب والإعارات',
            'delete-secondments' => 'حذف الندب والإعارات',
            'manage-secondments' => 'إدارة الندب والإعارات',

            // Secret Monitoring Management
            'view-secret-monitoring' => 'عرض الملاحظة السرية',
            'add-secret-monitoring' => 'إضافة ملاحظة سرية',
            'edit-secret-monitoring' => 'تعديل الملاحظة السرية',
            'delete-secret-monitoring' => 'حذف الملاحظة السرية',
            'manage-secret-monitoring' => 'إدارة الملاحظة السرية',
            'manage-settings' => 'إدارة إعدادات الطباعة والنظام',

            // Cultural Parade
            'view-cultural-parade' => 'عرض الطابور الثقافي',
            'manage-cultural-parade' => 'إدارة الطابور الثقافي',
        ];

        // Create permissions if they don't exist and update display names
        foreach ($permissions as $name => $displayName) {
            $permission = Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
            $permission->update(['display_name' => $displayName]);
        }

        // Officer Role - Full Permissions
        $officerRole = Role::firstOrCreate(
            ['name' => 'officer', 'guard_name' => 'web'],
            ['display_name' => 'ضابط']
        );

        // Officer gets all permissions
        $officerRole->syncPermissions(array_keys($permissions));

        // Soldier Role - Limited Permissions
        $soldierRole = Role::firstOrCreate(
            ['name' => 'soldier', 'guard_name' => 'web'],
            ['display_name' => 'عسكري']
        );

        // Soldier gets view-only permissions
        $soldierPermissions = [
            'view-dashboard',
            'view-rank-overview',
            'view-department-overview',
            'view-personnel',
            'view-personnel-details',
            'search-personnel',
            'view-person-records',
            'view-attachments',
            'download-attachments',
            'view-ledgers',
            'view-ledger-entries',
            'view-reports',
            'print-reports',
            'view-activity-logs',
            'view-vacations',
            'view-rests',
            'view-absences',
            'view-missions',
            'view-secondments',
            'view-secret-monitoring',
            'view-cultural-parade',
        ];

        $soldierRole->syncPermissions($soldierPermissions);

        $this->command->info('Roles and Permissions created/updated successfully!');
    }
}


