import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ReactSelect } from '@/components/ui/react-select-wrapper';
import type { SelectOption } from '@/components/ui/react-select-wrapper';
import { toast } from 'sonner';
import { Save, ArrowRight, User } from 'lucide-react';
import axios from 'axios';
import { usePage, router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { usePermissions } from '@/hooks/usePermissions';

export interface Role {
  id: number;
  name: string;
  display_name: string;
  description?: string;
}

export interface SystemUser {
  id: number;
  name: string;
  email: string;
  department?: string;
  status: 'active' | 'inactive';
  role?: string;
  role_display_name?: string;
  created_at: string;
}

interface PageProps {
  roles: Role[];
  user: SystemUser;
}

export default function EditUserPage() {
  const { roles, user } = usePage<{ props: PageProps }>().props as unknown as PageProps;
  const { can } = usePermissions();
  const [isLoading, setIsLoading] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<Role[]>(roles || []);

  // Check permission
  if (!can('edit-users')) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64" dir="rtl">
          <div className="text-center">
            <p className="text-red-500 text-xl mb-4">ليس لديك صلاحية للوصول لهذه الصفحة</p>
            <Button onClick={() => router.visit('/users')}>العودة للقائمة</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    department: user?.department || '',
    role: user?.role || '',
  });

  // تحويل الأدوار إلى options لـ react-select
  const roleOptions: SelectOption[] = useMemo(
    () => availableRoles.map(role => ({ value: role.name, label: role.display_name })),
    [availableRoles]
  );

  // Load roles if not provided
  useEffect(() => {
    if (!roles || roles.length === 0) {
      axios.get('/users/roles').then(response => {
        if (response.data && Array.isArray(response.data)) {
          setAvailableRoles(response.data);
        }
      }).catch(error => {
        console.error('Error fetching roles:', error);
      });
    }
  }, [roles]);

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        department: user.department || '',
        role: user.role || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.role) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.put(`/users/${user.id}`, formData);
      if (response.data.success) {
        toast.success(response.data.message);
        router.visit('/users');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'حدث خطأ أثناء تحديث المستخدم';
      toast.error(message);
      if (error.response?.data?.errors) {
        Object.values(error.response.data.errors).flat().forEach((err: any) => {
          toast.error(err);
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500">المستخدم غير موجود</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6" dir="rtl">
        {/* العنوان */}
        <div className="bg-gradient-to-l from-blue-800 via-blue-700 to-blue-600 dark:from-blue-900 dark:via-blue-800 dark:to-blue-700 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTEydjEyaDEyek0zNiAyMmgtMTJ2MTJoMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>
          <div className="relative flex justify-between items-center">
            <div>
              <h1 className="text-white text-3xl flex items-center gap-3">
                <User className="w-8 h-8" />
                تعديل بيانات المستخدم
              </h1>
              <p className="text-blue-100 mt-2 text-lg">
                تحديث معلومات المستخدم: {user.name}
              </p>
            </div>
            <Button
              variant="outline"
              className="bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2"
              onClick={() => router.visit('/users')}
            >
              <ArrowRight className="w-4 h-4" />
              العودة للقائمة
            </Button>
          </div>
        </div>

        {/* نموذج التعديل */}
        <Card className="border-0 shadow-lg dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <CardTitle className="text-right">بيانات المستخدم</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">الاسم الكامل <span className="text-red-500">*</span></Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="الاسم الكامل"
                    dir="rtl"
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني <span className="text-red-500">*</span></Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="example@domain.com"
                    dir="ltr"
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">كلمة المرور (اتركها فارغة للإبقاء عليها)</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">الجهة</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="الجهة التابع لها"
                    dir="rtl"
                    className="h-12"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>الدور <span className="text-red-500">*</span></Label>
                  <ReactSelect
                    value={formData.role}
                    onChange={(value) => setFormData({ ...formData, role: value })}
                    options={roleOptions}
                    placeholder="اختر الدور"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.visit('/users')}
                  className="h-12 px-8"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 h-12 px-8 gap-2"
                  disabled={isLoading}
                >
                  <Save className="w-5 h-5" />
                  {isLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

