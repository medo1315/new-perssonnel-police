import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { toast } from 'sonner';
import {
  Shield,
  Database,
  User,
  UserX,
  FileEdit,
  Settings,
  Eye,
  Bell,
  Plus,
  Clock,
  BookOpen,
  Calendar,
  Users,
  Activity,
  Award,
  Sparkles,
} from 'lucide-react';
import axios from 'axios';
import { router } from '@inertiajs/react';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import { dashboardTestRolePermissionCategories } from '@/lib/dashboard-test-permissions';

interface Permission {
  name: string;
  display_name: string;
}

interface Role {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  permissions: string[];
  users_count: number;
  created_at: string;
}

type PermissionCategoryGroup = {
  title: string;
  permissions: string[];
};

type PermissionCategory = {
  title: string;
  icon: any;
  permissions: string[];
  groups?: PermissionCategoryGroup[];
};

const DASHBOARD_CARD_CATEGORY_ICONS = {
  'dashboard-card-main': Database,
  'dashboard-card-specialized': Award,
  'dashboard-card-secondary': FileEdit,
  'dashboard-card-ledger43': BookOpen,
  'dashboard-card-vacations': Calendar,
  'dashboard-card-teams': Users,
  'dashboard-card-sick': Activity,
  'dashboard-card-service-termination': FileEdit,
  'dashboard-card-deviants-secret-monitoring': ShieldAlert,
  'dashboard-card-appointment-evaluations': Award,
  'dashboard-card-general': Sparkles,
} as const;

// Permission categories with their permissions
const PERMISSION_CATEGORIES = {
  dashboard: {
    title: 'لوحة التحكم والنظرة العامة',
    icon: Database,
    permissions: [
      'view-dashboard',
      'view-rank-overview',
      'view-department-overview',
      'manage-ranks',
      'manage-departments',
    ]
  },
  personnel: {
    title: 'إدارة الأفراد',
    icon: User,
    permissions: [
      'add-personnel',
      'view-personnel',
      'edit-personnel',
      'delete-personnel',
      'view-personnel-details',
      'search-personnel',
    ]
  },
  records: {
    title: 'سجلات الأفراد والمرفقات',
    icon: FileEdit,
    permissions: [
      'view-person-records',
      'add-person-records',
      'edit-person-records',
      'delete-person-records',
      'view-attachments',
      'download-attachments',
      'delete-attachments',
    ]
  },
  ledgers: {
    title: 'إدارة الدفاتر',
    icon: Database,
    permissions: [
      'view-ledgers',
      'view-ledger-entries',
      'add-ledger-entries',
      'edit-ledger-entries',
      'delete-ledger-entries',
    ]
  },
  vacations: {
    title: 'إدارة الإجازات',
    icon: FileEdit,
    permissions: [
      'view-vacations',
      'add-vacations',
      'edit-vacations',
      'delete-vacations',
      'approve-vacations',
    ]
  },
  rests: {
    title: 'إدارة الراحات',
    icon: Clock,
    permissions: [
      'view-rests',
      'add-rests',
      'edit-rests',
      'delete-rests',
    ]
  },
  absences: {
    title: 'إدارة الغياب',
    icon: UserX,
    permissions: [
      'view-absences',
      'add-absences',
      'edit-absences',
      'delete-absences',
    ]
  },
  missions: {
    title: 'إدارة المأموريات',
    icon: Database,
    permissions: [
      'view-missions',
      'add-missions',
      'edit-missions',
      'delete-missions',
      'manage-missions',
    ]
  },
  secondments: {
    title: 'إدارة الندب والإعارات',
    icon: FileEdit,
    permissions: [
      'view-secondments',
      'add-secondments',
      'edit-secondments',
      'delete-secondments',
      'manage-secondments',
    ]
  },
  secretMonitoring: {
    title: 'إدارة المراقبة السرية',
    icon: Eye,
    permissions: [
      'view-secret-monitoring',
      'add-secret-monitoring',
      'edit-secret-monitoring',
      'delete-secret-monitoring',
      'manage-secret-monitoring',
    ]
  },
  teams: {
    title: 'إدارة الفرق',
    icon: User,
    permissions: [
      'view-teams',
      'add-teams',
      'edit-teams',
      'delete-teams',
      'manage-teams',
      'archive-teams',
      'restore-teams',
      'complete-teams',
      'save-team-results',
    ]
  },
  reports: {
    title: 'التقارير والتصدير',
    icon: FileEdit,
    permissions: [
      'view-reports',
      'generate-reports',
      'print-reports',
      'export-data',
    ]
  },
  activityLogs: {
    title: 'سجلات النشاط',
    icon: Eye,
    permissions: [
      'view-activity-logs',
      'filter-activity-logs',
    ]
  },
  users: {
    title: 'إدارة المستخدمين',
    icon: User,
    permissions: [
      'view-users',
      'add-users',
      'edit-users',
      'delete-users',
      'toggle-user-status',
    ]
  },
  roles: {
    title: 'إدارة الأدوار والصلاحيات',
    icon: Shield,
    permissions: [
      'view-roles',
      'add-roles',
      'edit-roles',
      'delete-roles',
      'assign-permissions',
    ]
  },
  system: {
    title: 'إعدادات النظام',
    icon: Settings,
    permissions: [
      'system-settings',
      'manage-settings',
      'manage-backup',
    ]
  },
  notifications: {
    title: 'الإشعارات والتنبيهات',
    icon: Bell,
    permissions: [
      'view-notifications',
      'manage-notifications',
      'manage-notification-settings',
    ]
  },
  reminders: {
    title: 'إدارة التنبيهات والمتابعة',
    icon: Bell,
    permissions: [
      'view-reminders',
      'add-reminders',
      'edit-reminders',
      'delete-reminders',
      'toggle-reminders',
    ]
  },
  culturalParade: {
    title: 'الطابور الثقافي',
    icon: FileEdit,
    permissions: [
      'view-cultural-parade',
      'manage-cultural-parade',
    ]
  },
  ...Object.fromEntries(
    Object.entries(dashboardTestRolePermissionCategories).map(([key, category]) => [
      key,
      {
        ...category,
        icon: DASHBOARD_CARD_CATEGORY_ICONS[key as keyof typeof DASHBOARD_CARD_CATEGORY_ICONS] ?? Database,
      },
    ]),
  ),
} as const satisfies Record<string, PermissionCategory>;

export function RoleManagement() {
  const { can } = usePermissions();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [deleteRoleId, setDeleteRoleId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    display_name: '',
    description: '',
  });

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [openCategories, setOpenCategories] = useState<string[]>([]);

  // Fetch roles and permissions
  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/roles');
      setRoles(response.data);
    } catch (error) {
      console.error('Error fetching roles:', error);
      toast.error('حدث خطأ أثناء تحميل الأدوار');
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await axios.get('/api/permissions');
      setPermissions(response.data);
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      display_name: '',
      description: '',
    });
    setSelectedPermissions([]);
  };

  const handleAddRole = async () => {
    if (!formData.name || !formData.display_name) {
      toast.error('يرجى إدخال اسم الدور بالإنجليزية والعربية');
      return;
    }

    try {
      await axios.post('/api/roles', {
        name: formData.name,
        display_name: formData.display_name,
        description: formData.description,
        permissions: selectedPermissions,
      });

      toast.success('تم إضافة الدور بنجاح');
      setOpenAddDialog(false);
      resetForm();
      fetchRoles();
      router.reload({ only: ['roles'] });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة الدور');
    }
  };

  const handleEditRole = async () => {
    if (!selectedRole) return;

    try {
      await axios.put(`/api/roles/${selectedRole.id}`, {
        display_name: formData.display_name,
        description: formData.description,
        permissions: selectedPermissions,
      });

      toast.success('تم تحديث الدور بنجاح');
      setOpenEditDialog(false);
      setSelectedRole(null);
      resetForm();
      fetchRoles();
      router.reload({ only: ['roles'] });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث الدور');
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    try {
      await axios.delete(`/api/roles/${roleId}`);
      toast.success('تم حذف الدور بنجاح');
      setDeleteRoleId(null);
      fetchRoles();
      router.reload({ only: ['roles'] });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف الدور');
      setDeleteRoleId(null);
    }
  };

  const openEditDialogWithRole = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      display_name: role.display_name,
      description: role.description || '',
    });
    setSelectedPermissions(role.permissions);
    setOpenEditDialog(true);
  };

  const toggleAllInCategory = (category: string, value: boolean) => {
    const categoryPermissions = (PERMISSION_CATEGORIES as any)[category]?.permissions || [];

    if (value) {
      // Add all permissions in category
      const newPermissions = [...new Set([...selectedPermissions, ...categoryPermissions])];
      setSelectedPermissions(newPermissions);
    } else {
      // Remove all permissions in category
      const newPermissions = selectedPermissions.filter(p => !categoryPermissions.includes(p));
      setSelectedPermissions(newPermissions);
    }
  };

  const isCategoryFullyChecked = (category: string): boolean => {
    const categoryPermissions = (PERMISSION_CATEGORIES as any)[category]?.permissions || [];
    return categoryPermissions.every((p: string) => selectedPermissions.includes(p));
  };

  const togglePermission = (permission: string) => {
    if (selectedPermissions.includes(permission)) {
      setSelectedPermissions(selectedPermissions.filter(p => p !== permission));
    } else {
      setSelectedPermissions([...selectedPermissions, permission]);
    }
  };

  const getPermissionDisplayName = (permissionName: string): string => {
    const perm = permissions.find(p => p.name === permissionName);
    return perm?.display_name || permissionName;
  };

  const PermissionCheckbox = ({ permission }: { permission: string }) => (
    <div
      className="flex flex-row-reverse items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors justify-end"
      onClick={(e) => e.stopPropagation()}
    >
      <Label
        className="text-sm cursor-pointer flex-1 text-right"
        onClick={(e) => {
          e.stopPropagation();
          togglePermission(permission);
        }}
      >
        {getPermissionDisplayName(permission)}
      </Label>
      <Checkbox
        checked={selectedPermissions.includes(permission)}
        onCheckedChange={() => togglePermission(permission)}
        className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
      />
    </div>
  );

  const PermissionsEditor = () => (
    <Accordion
      type="multiple"
      value={openCategories}
      onValueChange={setOpenCategories}
      className="space-y-3"
      dir="rtl"
    >
      {Object.entries(PERMISSION_CATEGORIES).map(([key, category]) => {
        const IconComponent = category.icon;

        return (
          <AccordionItem
            key={key}
            value={key}
            className="bg-slate-50 dark:bg-slate-900 rounded-lg border-2 border-slate-200 dark:border-slate-700 overflow-hidden"
          >
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 hover:no-underline">
              <div className="flex items-center justify-between gap-3 w-full">
                <div className="flex items-center gap-2 flex-row-reverse">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{category.title}</span>
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <IconComponent className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant={isCategoryFullyChecked(key) ? "default" : "outline"}
                    onClick={() => toggleAllInCategory(key, true)}
                    className={`text-xs h-7 px-2 ${isCategoryFullyChecked(key) ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                  >
                    تحديد الكل
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleAllInCategory(key, false)}
                    className="text-xs h-7 px-2"
                  >
                    إلغاء الكل
                  </Button>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2">
              {'groups' in category && category.groups && category.groups.length > 0 ? (
                <div className="space-y-4">
                  {category.groups.map((group) => (
                    <div
                      key={`${key}-${group.title}`}
                      className="rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-800/60"
                    >
                      <div className="mb-2 border-b border-slate-200 pb-2 text-right text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                        {group.title}
                      </div>
                      <div className="space-y-1 pr-2">
                        {group.permissions.map((permission) => (
                          <PermissionCheckbox key={permission} permission={permission} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pr-4 space-y-1">
                  {category.permissions.map(permission => (
                    <PermissionCheckbox key={permission} permission={permission} />
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );

  if (!can('view-roles')) {
    return (
      <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
        <div className="text-center space-y-4">
          <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
            <ShieldAlert className="w-12 h-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الأدوار</h2>
          <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-600 dark:text-slate-400">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <Card className="border-0 shadow-lg dark:bg-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 flex-row-reverse">
              <span>الأدوار المتاحة ({toArabicNumerals(roles.length)})</span>
              <Shield className="w-5 h-5 text-blue-600" />
            </CardTitle>

            {can('add-roles') && (
              <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
                <DialogTrigger asChild>
                  <Button
                    className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30 flex-row-reverse gap-2"
                    onClick={resetForm}
                  >
                    <Plus className="w-5 h-5" />
                    إضافة دور جديد
                  </Button>
                </DialogTrigger>

                <DialogContent className="sm:max-w-[900px] max-h-[90vh]" dir="rtl">
                  <DialogHeader>
                    <DialogTitle className="text-right">إضافة دور جديد</DialogTitle>
                    <DialogDescription className="text-right">
                      قم بإدخال اسم الدور ووصفه وتحديد الصلاحيات
                    </DialogDescription>
                  </DialogHeader>

                  <ScrollArea className="max-h-[calc(90vh-200px)]">
                    <div className="space-y-6 py-4 px-1">
                      <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                        <div className="space-y-2">
                          <Label htmlFor="role-name">اسم الدور (بالإنجليزية) <span className="text-red-500">*</span></Label>
                          <Input
                            id="role-name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="manager"
                            dir="ltr"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role-display-name">اسم الدور (بالعربية) <span className="text-red-500">*</span></Label>
                          <Input
                            id="role-display-name"
                            value={formData.display_name}
                            onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                            placeholder="مدير الإدارة"
                            dir="rtl"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role-desc">الوصف</Label>
                          <Textarea
                            id="role-desc"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="وصف مختصر للدور"
                            dir="rtl"
                            rows={3}
                          />
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-lg">الصلاحيات التفصيلية</h3>
                        <PermissionsEditor />
                      </div>
                    </div>
                  </ScrollArea>

                  <DialogFooter className="flex-row-reverse gap-2 border-t pt-4">
                    <Button onClick={handleAddRole} className="bg-green-600 hover:bg-green-700">
                      إضافة الدور
                    </Button>
                    <Button variant="outline" onClick={() => setOpenAddDialog(false)}>
                      إلغاء
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {roles.map((role) => (
              <Card key={role.id} className="border-2 hover:shadow-lg transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100">
                          {role.display_name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{role.name}</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {role.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">{role.description}</p>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">عدد المستخدمين:</span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{toArabicNumerals(role.users_count)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">الصلاحيات:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{toArabicNumerals(role.permissions.length)}</span>
                  </div>

                  {!['officer', 'soldier'].includes(role.name) && (can('edit-roles') || can('delete-roles')) && (
                    <div className="flex gap-2 pt-3 border-t">
                      {can('edit-roles') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => openEditDialogWithRole(role)}
                        >
                          تعديل
                        </Button>
                      )}
                      {can('delete-roles') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteRoleId(role.id)}
                        >
                          حذف
                        </Button>
                      )}
                    </div>
                  )}
                  {['officer', 'soldier'].includes(role.name) && (
                    <div className="pt-3 border-t text-center">
                      <span className="text-xs text-slate-500 dark:text-slate-400">دور افتراضي</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
        <DialogContent className="sm:max-w-[900px] max-h-[90vh]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">تعديل الدور</DialogTitle>
            <DialogDescription className="text-right">
              تعديل بيانات وصلاحيات الدور: {selectedRole?.display_name}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(90vh-200px)]">
            <div className="space-y-6 py-4 px-1">
              <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="edit-role-display-name">اسم الدور (بالعربية) <span className="text-red-500">*</span></Label>
                  <Input
                    id="edit-role-display-name"
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                    dir="rtl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-role-desc">الوصف</Label>
                  <Textarea
                    id="edit-role-desc"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    dir="rtl"
                    rows={3}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-lg">الصلاحيات التفصيلية</h3>
                <PermissionsEditor />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter className="flex-row-reverse gap-2 border-t pt-4">
            <Button onClick={handleEditRole} className="bg-blue-600 hover:bg-blue-700">
              حفظ التعديلات
            </Button>
            <Button variant="outline" onClick={() => setOpenEditDialog(false)}>
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteRoleId} onOpenChange={() => setDeleteRoleId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription className="text-right">
              هل أنت متأكد من حذف هذا الدور؟ هذا الإجراء لا يمكن التراجع عنه.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={() => deleteRoleId && handleDeleteRole(deleteRoleId)}
              className="bg-red-600 hover:bg-red-700"
            >
              حذف
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}



