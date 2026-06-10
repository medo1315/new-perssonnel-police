import { useState, useEffect } from 'react';
import { Shield, Users as UsersIcon } from 'lucide-react';
import { UserManagement } from '@/pages/dashboard/users/UserManagement';
import { RoleManagement } from '@/pages/dashboard/users/RoleManagement';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

export default function UsersPage() {
    const [activeTab, setActiveTab] = useState(() => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('tab') || 'users';
    });

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');
        if (tab && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [window.location.search]);

    const handleTabChange = (value: string) => {
        if (value === activeTab) return;
        setActiveTab(value);
        
        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.pushState(window.history.state, '', url.toString());
    };

    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'users';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

  return (
    <DashboardLayout>
    <div className="space-y-6" dir="rtl">
      <PageGradientHeader
        title="إدارة المستخدمين والأدوار"
        description="إدارة حسابات المستخدمين والأدوار والتحكم التفصيلي في الصلاحيات"
        pageInfo={{
            title: 'إدارة المستخدمين والصلاحيات',
            description: 'هذه الواجهة مخصصة للتحكم الشامل في حسابات مستخدمي النظام ومنح أو سحب الصلاحيات منهم بشكل دقيق ومفصل.',
            sections: [
                {
                    title: 'قسم المستخدمين',
                    items: [
                        'يُستخدم لإنشاء حسابات جديدة، أو تعديل الحسابات الحالية لمدخلي البيانات.',
                        'يُمكنك من هنا ربط كل مستخدم بدور (Role) معين أو إيقاف حسابه إن استدعى الأمر.'
                    ]
                },
                {
                    title: 'قسم الأدوار والصلاحيات',
                    items: [
                        'الأدوار (Roles) هي مجموعات جاهزة من الصلاحيات.',
                        'يمكنك إنشاء دور جديد، وتحديد أي الصفحات والدفاتر يُسمح برؤيتها أو تعديلها لمن يمتلك هذا الدور.',
                        'بمجرد تعديل صلاحيات "الدور"، سينعكس التحديث على كافة المستخدمين المرتبطين بهذا الدور تلقائياً.'
                    ]
                }
            ],
            tips: [
                'عند إنشاء مستخدم جديد، تأكد من اختيار الدور الصحيح لضمان عدم وصوله لمعلومات غير مصرح له بها.',
                'التبويب العلوي يسمح لك بالتنقل بسهولة بين عرض المستخدمين وإدارة الأدوار.'
            ]
        }}
      />

      {/* Tabs */}
      <Card className="border-0 shadow-lg dark:bg-slate-800">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
          <TabsList className="w-full grid grid-cols-2 h-16 bg-slate-100 dark:bg-slate-900 rounded-xl p-2">
            <TabsTrigger 
              value="users" 
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-lg"
            >
              <UsersIcon className="w-5 h-5" />
              <span>المستخدمين</span>
            </TabsTrigger>
            <TabsTrigger 
              value="roles" 
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-lg"
            >
              <Shield className="w-5 h-5" />
              <span>الأدوار</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="users" className="m-0">
              <UserManagement />
            </TabsContent>

            <TabsContent value="roles" className="m-0">
              <RoleManagement />
            </TabsContent>
          </div>
        </Tabs>
      </Card>
    </div>
    </DashboardLayout>
  );
}

// Keep the old export for backward compatibility
export { UsersPage as UserManagementWithRoles };
