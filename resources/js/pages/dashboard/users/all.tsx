import { useState, useEffect } from 'react';
import { Shield, Users as UsersIcon } from 'lucide-react';
import { UserManagement } from '@/pages/dashboard/users/UserManagement';
import { RoleManagement } from '@/pages/dashboard/users/RoleManagement';
import { DashboardLayout } from '@/layouts/dashboard-layout';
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
      {/* العنوان */}
      <div className="bg-gradient-to-l from-blue-800 via-blue-700 to-blue-600 dark:from-blue-900 dark:via-blue-800 dark:to-blue-700 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTEydjEyaDEyek0zNiAyMmgtMTJ2MTJoMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>
        <div className="relative flex justify-between items-center">
          <div>
            <h1 className="text-white text-3xl">إدارة المستخدمين والأدوار</h1>
            <p className="text-blue-100 mt-2 text-lg">
              إدارة حسابات المستخدمين والأدوار والتحكم التفصيلي في الصلاحيات
            </p>
          </div>
          <Shield className="w-16 h-16 text-white/30" />
        </div>
      </div>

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
