<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class PermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Define all permissions organized by category
        $permissions = [
            // Dashboard & Overview
            'view-dashboard' => 'عرض لوحة التحكم',
            'view-rank-overview' => 'عرض نظرة عامة على الدرجات',
            'view-department-overview' => 'عرض نظرة عامة على الأقسام',
            'manage-ranks' => 'إدارة الدرجات',
            'manage-departments' => 'إدارة الأقسام',

            // Personnel Management
            'add-personnel' => 'إضافة فرد',
            'view-personnel' => 'عرض الأفراد',
            'edit-personnel' => 'تعديل بيانات الأفراد',
            'delete-personnel' => 'حذف الأفراد',
            'view-personnel-details' => 'عرض التفاصيل الكاملة للأفراد',
            'search-personnel' => 'البحث في الأفراد',

            // Person Records
            'view-person-records' => 'عرض سجلات الأفراد',
            'add-person-records' => 'إضافة سجلات الأفراد',
            'edit-person-records' => 'تعديل سجلات الأفراد',
            'delete-person-records' => 'حذف سجلات الأفراد',
            'view-attachments' => 'عرض المرفقات',
            'download-attachments' => 'تحميل المرفقات',
            'delete-attachments' => 'حذف المرفقات',

            // Ledgers Management
            'view-ledgers' => 'عرض الدفاتر',
            'view-ledger-entries' => 'عرض قيود الدفاتر',
            'add-ledger-entries' => 'إضافة قيود الدفاتر',
            'edit-ledger-entries' => 'تعديل قيود الدفاتر',
            'delete-ledger-entries' => 'حذف قيود الدفاتر',

            // Vacations Management
            'view-vacations' => 'عرض الإجازات',
            'add-vacations' => 'إضافة إجازات',
            'edit-vacations' => 'تعديل الإجازات',
            'delete-vacations' => 'حذف الإجازات',
            'approve-vacations' => 'الموافقة على الإجازات',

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
            'view-secret-monitoring' => 'عرض المراقبة السرية',
            'add-secret-monitoring' => 'إضافة مراقبة سرية',
            'edit-secret-monitoring' => 'تعديل المراقبة السرية',
            'delete-secret-monitoring' => 'حذف المراقبة السرية',
            'manage-secret-monitoring' => 'إدارة المراقبة السرية',

            // Teams Management
            'view-teams' => 'عرض الفرق',
            'add-teams' => 'إضافة فرق',
            'edit-teams' => 'تعديل الفرق',
            'delete-teams' => 'حذف الفرق',
            'manage-teams' => 'إدارة الفرق',
            'archive-teams' => 'أرشفة الفرق',
            'restore-teams' => 'استعادة الفرق',
            'complete-teams' => 'إنهاء الفرق',
            'save-team-results' => 'حفظ نتائج الفرق',

            // Notifications Management
            'view-notifications' => 'عرض الإشعارات',
            'manage-notifications' => 'إدارة الإشعارات',
            'manage-notification-settings' => 'التحكم في إعدادات الإشعارات',

            // Reminders Management
            'view-reminders' => 'عرض التنبيهات والمتابعة',
            'add-reminders' => 'إضافة تنبيهات جديدة',
            'edit-reminders' => 'تعديل التنبيهات',
            'delete-reminders' => 'حذف التنبيهات',
            'toggle-reminders' => 'تفعيل/تعطيل التنبيهات',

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
            'edit-users' => 'تعديل المستخدمين',
            'delete-users' => 'حذف المستخدمين',
            'toggle-user-status' => 'تفعيل/تعطيل المستخدمين',

            // Roles & Permissions
            'view-roles' => 'عرض الأدوار',
            'add-roles' => 'إضافة أدوار',
            'edit-roles' => 'تعديل الأدوار',
            'delete-roles' => 'حذف الأدوار',
            'assign-permissions' => 'تعيين الصلاحيات',

            // System Settings
            'system-settings' => 'إعدادات النظام',
            'manage-settings' => 'إدارة إعدادات النظام والطباعة',
            'manage-backup' => 'إدارة النسخ الاحتياطي',

            // Cultural Parade
            'view-cultural-parade' => 'عرض الطابور الثقافي',
            'manage-cultural-parade' => 'إدارة الطابور الثقافي',
        ];

        // Create or update all permissions
        foreach ($permissions as $name => $displayName) {
            Permission::updateOrCreate(
                [
                    'name' => $name,
                    'guard_name' => 'web',
                ],
                [
                    'display_name' => $displayName,
                ]
            );
        }

        $this->command->info('Permissions created/updated successfully!');
    }
}


