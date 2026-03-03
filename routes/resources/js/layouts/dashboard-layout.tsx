import { useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Toaster as Sonner } from 'sonner';
import { AppSidebar } from '@/components/AppSidebar';
import { Header } from '@/components/Header';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { type SharedData } from '@/types';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const page = usePage<SharedData>();
  const { auth } = page.props;
  const user = auth.user;
  const currentPath = page.url;
  const isOverviewPage = currentPath.includes('force-overview') || currentPath.includes('rank-overview') || currentPath.includes('department-overview');

  // ميزة الرجوع للخلف عبر زر Backspace على مستوى النظام
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // إذا تم التعامل مع الحدث بالفعل في مكان آخر (مثل صفحة الدرجات)، نتجاهله
      if (e.defaultPrevented) return;

      const target = e.target as HTMLElement;
      // التحقق من حقول الإدخال لتجنب المسح بالخطأ
      const isInput = target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        target.closest('.select-container') ||
        target.closest('[role="combobox"]') ||
        target.closest('.rdp'); // تقويم dates

      if (e.key === 'Backspace' && !isInput) {
        e.preventDefault();
        window.history.back();
      }
    };

    window.addEventListener('keydown', handleKeyDown, false);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);




  return (
    <NotificationProvider>
      <SidebarProvider>
        <LoadingOverlay />
        <div className="flex h-screen w-full bg-background overflow-hidden" dir="rtl">
          <AppSidebar />
          <SidebarInset className="flex-1 w-0 min-w-0 h-full flex flex-col overflow-hidden relative z-0">
            <Header />
            <main className={isOverviewPage ? 'flex-1 overflow-y-auto overflow-x-hidden bg-background w-full max-w-full relative z-0' : 'flex-1 px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6 w-full max-w-full bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-slate-900 dark:to-slate-800 overflow-y-auto overflow-x-hidden relative z-10'}>
              {children}
            </main>
          </SidebarInset>
        </div>
        <Sonner position="top-center" dir="rtl" />
      </SidebarProvider>
    </NotificationProvider>
  );
}
