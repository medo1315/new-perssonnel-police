import { useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Bell, Check, Trash2, AlertCircle, Info, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { route } from 'ziggy-js';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { toast } from 'sonner';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface NotificationItem {
    id: number;
    type: 'warning' | 'info' | 'success' | 'error';
    title: string;
    message: string;
    read: boolean;
    category: string;
    created_at: string;
    metadata?: {
        url?: string;
        entry_id?: number;
        ledger_id?: string;
        route_name?: string;
        search_term?: string;
        person_name?: string;
        department_id?: number;
        route_param?: any;
        source?: string;
    };
}

interface PaginationData {
    data: NotificationItem[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function NotificationsPage() {
    const { notifications: paginatedNotifications, unreadCount, allCount, readCount } = usePage<{
        notifications: PaginationData;
        unreadCount: number;
        allCount: number;
        readCount: number;
    }>().props;
    const { can } = usePermissions();

    const [selectedTab, setSelectedTab] = useState('all');
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const notifications = paginatedNotifications.data;

    const handleMarkAsRead = (id: number) => {
        router.post(route('notifications.read', id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('تم تحديد الإشعار كمقروء');
            }
        });
    };

    const handleDelete = () => {
        if (deleteId) {
            router.delete(route('notifications.delete', deleteId), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('تم حذف الإشعار بنجاح');
                    setDeleteId(null);
                }
            });
        }
    };

    const handleMarkAllAsRead = () => {
        router.post(route('notifications.read-all'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('تم تحديد جميع الإشعارات كمقروءة');
            }
        });
    };

    const handleTabChange = (value: string) => {
        setSelectedTab(value);
        router.get(route('notifications'), { filter: value }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const handleNotificationClick = (notification: NotificationItem) => {
        if (!notification.read && can('manage-notifications')) {
            handleMarkAsRead(notification.id);
        }

        // If we have a direct route_name (like teams.index)
        if (notification.metadata?.route_name) {
            let url = route(notification.metadata.route_name, notification.metadata.route_param as any) as unknown as string;
            if (notification.metadata.search_term) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(notification.metadata.search_term);
            }
            router.visit(url);
            return;
        }

        // Fallback for license notifications (for existing ones or those without explicit route_name)
        if (notification.metadata?.source === 'personnel_field' && notification.message.includes('رخصة قيادة')) {
            let name = '';
            const match = notification.message.match(/الفرد:\s*(.*?)(?:\s+منذ|\s+اليوم|$)/);
            if (match) {
                name = match[1].trim();
            }
            let url = route('dashboard.drivers') as unknown as string;
            if (name) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(name);
            }
            router.visit(url);
            return;
        }

        // Fallback for evaluation notifications
        if (notification.message.includes('مستحق للتقييم')) {
            let name = '';
            const match = notification.message.match(/الفرد:\s*(.*?)\s*مستحق/);
            if (match) {
                name = match[1].trim();
            }
            let url = route('dashboard.evaluation') as unknown as string;
            if (name) {
                url += (url.includes('?') ? '&' : '?') + 'search=' + encodeURIComponent(name);
            }
            router.visit(url);
            return;
        }

        // If we have a ledger_id, go to that ledger
        if (notification.metadata?.ledger_id) {
            router.visit(route('ledgers.view', notification.metadata.ledger_id), {
                data: {
                    ...(notification.metadata.entry_id ? { highlight: notification.metadata.entry_id } : {}),
                    ...(notification.metadata.person_name ? { search: notification.metadata.person_name } : {})
                }
            });
            return;
        }

        // Fallback to url if provided (though we're moving away from absolute URLs)
        if (notification.metadata?.url) {
            router.visit(notification.metadata.url, {
                data: notification.metadata.entry_id ? { highlight: notification.metadata.entry_id } : {}
            });
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6" dir="rtl">
                {!can('view-notifications') ? (
                    <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
                        <div className="text-center space-y-4">
                            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                                <ShieldAlert className="w-12 h-12 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الإشعارات</h2>
                            <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* العنوان */}
                        <div className="bg-gradient-to-l from-blue-800 via-blue-700 to-blue-600 text-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTEydjEyaDEyek0zNiAyMmgtMTJ2MTJoMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-white/20 dark:bg-slate-800/60 p-4 rounded-xl backdrop-blur-sm">
                                            <Bell className="w-8 h-8 text-white dark:text-slate-100" />
                                        </div>
                                        <div className="text-right">
                                            <h1 className="text-white dark:text-slate-100 text-3xl">الإشعارات</h1>
                                            <p className="text-blue-100 dark:text-slate-300 mt-2 text-lg">
                                                جميع الإشعارات والتحديثات
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {unreadCount > 0 && (
                                            <Badge className="bg-white text-blue-700 hover:bg-white/90 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 px-4 py-2 text-base font-mono font-semibold">
                                                {toArabicNumerals(unreadCount)} إشعار جديد
                                            </Badge>
                                        )}
                                        <Button
                                            onClick={() => router.visit('/dashboard')}
                                            className="bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 shadow-xl hover:shadow-2xl transition-all duration-300 flex-row-reverse gap-3 px-6 text-base font-semibold dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700"
                                        >
                                            <ArrowLeft className="w-5 h-5" />
                                            عودة للوحة التحكم
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* الأدوات العلوية */}
                        <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 dark:border-slate-800">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <Tabs value={selectedTab} onValueChange={handleTabChange} dir="rtl">
                                        <TabsList className="bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700/60">
                                            <TabsTrigger
                                                value="all"
                                                className="gap-2 dark:text-slate-300 dark:data-[state=active]:bg-slate-200/10 dark:data-[state=active]:text-white"
                                            >
                                                <span>الكل</span>
                                                <Badge variant="secondary" className="text-xs dark:bg-slate-700 dark:text-slate-100 font-mono font-semibold">
                                                    {toArabicNumerals(allCount)}
                                                </Badge>
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="unread"
                                                className="gap-2 dark:text-slate-300 dark:data-[state=active]:bg-slate-200/10 dark:data-[state=active]:text-white"
                                            >
                                                <span>غير مقروء</span>
                                                <Badge className="bg-blue-600 text-xs dark:bg-blue-500 dark:text-white font-mono font-semibold">
                                                    {toArabicNumerals(unreadCount)}
                                                </Badge>
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="read"
                                                className="gap-2 dark:text-slate-300 dark:data-[state=active]:bg-slate-200/10 dark:data-[state=active]:text-white"
                                            >
                                                <span>مقروء</span>
                                                <Badge variant="secondary" className="text-xs dark:bg-slate-700 dark:text-slate-100 font-mono font-semibold">
                                                    {toArabicNumerals(readCount)}
                                                </Badge>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                    {unreadCount > 0 && can('manage-notifications') && (
                                        <Button
                                            variant="outline"
                                            onClick={handleMarkAllAsRead}
                                            className="gap-2 dark:bg-slate-850 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                                        >
                                            <Check className="w-4 h-4" />
                                            تحديد الكل كمقروء
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* قائمة الإشعارات */}
                        <div className="max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                            <div className="space-y-4">
                                {notifications.length > 0 ? (
                                    notifications.map((notification) => (
                                        <Card
                                            key={notification.id}
                                            onClick={() => handleNotificationClick(notification)}
                                            className={`border-0 shadow-md hover:shadow-lg transition-all ${notification.metadata?.url ? 'cursor-pointer hover:border-r-blue-300' : ''} ${!notification.read
                                                ? 'bg-blue-50/50 border-r-4 border-r-blue-500 dark:bg-slate-900 dark:border-r-slate-600'
                                                : 'bg-white dark:bg-slate-900'
                                                }`}
                                        >
                                            <CardContent className="p-6">
                                                <div className="flex items-start gap-4">
                                                    {/* الأيقونة */}
                                                    <div
                                                        className={`p-3 rounded-xl flex-shrink-0 ${notification.type === 'warning'
                                                            ? 'bg-amber-100 dark:bg-amber-500/20'
                                                            : notification.type === 'success'
                                                                ? 'bg-green-100 dark:bg-green-500/20'
                                                                : 'bg-blue-100 dark:bg-slate-800'
                                                            }`}
                                                    >
                                                        {notification.type === 'warning' ? (
                                                            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-300" />
                                                        ) : notification.type === 'success' ? (
                                                            <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-300" />
                                                        ) : (
                                                            <Info className="w-6 h-6 text-blue-600 dark:text-slate-200" />
                                                        )}
                                                    </div>

                                                    {/* المحتوى */}
                                                    <div className="flex-1 text-right">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h3
                                                                className={`text-base ${!notification.read
                                                                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                                                                    : 'font-medium text-slate-700 dark:text-slate-300'
                                                                    }`}
                                                            >
                                                                {notification.title}
                                                            </h3>
                                                            {!notification.read && (
                                                                <Badge className="bg-blue-600 dark:bg-blue-500">جديد</Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
                                                            {notification.message}
                                                        </p>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                                                <span>
                                                                    {formatDateArabic(notification.created_at)}
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    {toArabicNumerals(new Date(notification.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {!notification.read && can('manage-notifications') && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleMarkAsRead(notification.id);
                                                                        }}
                                                                        className="gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-slate-200 dark:hover:text-slate-100 dark:hover:bg-slate-800"
                                                                    >
                                                                        <Check className="w-4 h-4" />
                                                                        تحديد كمقروء
                                                                    </Button>
                                                                )}
                                                                {can('manage-notifications') && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setDeleteId(notification.id);
                                                                        }}
                                                                        className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-slate-800"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                        حذف
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 dark:border-slate-800">
                                        <CardContent className="p-20">
                                            <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
                                                <div className="bg-slate-100 dark:bg-slate-800 w-24 h-24 rounded-full flex items-center justify-center mb-6 animate-pulse">
                                                    <Bell className="w-12 h-12 text-slate-400 dark:text-slate-200" />
                                                </div>
                                                <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-100 mb-3">
                                                    لا توجد إشعارات
                                                </h3>
                                                <p className="text-lg text-slate-500 dark:text-slate-400 max-w-md">
                                                    {selectedTab === 'unread'
                                                        ? 'جميل جداً! لقد قرأت جميع الإشعارات.'
                                                        : 'هذه القائمة فارغة حالياً، لا توجد تنبيهات هنا.'}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </div>

                        {/* Pagination */}
                        {paginatedNotifications.last_page > 1 && (
                            <div className="flex justify-center gap-2 mt-6">
                                {Array.from({ length: paginatedNotifications.last_page }, (_, i) => i + 1).map((page) => (
                                    <Button
                                        key={page}
                                        variant={paginatedNotifications.current_page === page ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => router.get(route('notifications'), { page, filter: selectedTab }, { preserveScroll: true })}
                                        className="dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700"
                                    >
                                        {toArabicNumerals(page)}
                                    </Button>
                                ))}
                            </div>
                        )}

                        {/* Delete Confirmation Dialog */}
                        <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
                            <AlertDialogContent className="dark:bg-slate-900 dark:border-slate-800" dir="rtl">
                                <AlertDialogHeader>
                                    <AlertDialogTitle className="text-right dark:text-slate-100 text-xl">هل أنت متأكد من الحذف؟</AlertDialogTitle>
                                    <AlertDialogDescription className="text-right dark:text-slate-400 text-base mt-2">
                                        لا يمكن التراجع عن هذا الإجراء. سيتم حذف الإشعار نهائياً من النظام.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="flex-row-reverse gap-3 mt-6">
                                    <AlertDialogAction
                                        onClick={handleDelete}
                                        className="bg-red-600 hover:bg-red-700 text-white border-0 px-6"
                                    >
                                        تأكيد الحذف
                                    </AlertDialogAction>
                                    <AlertDialogCancel className="dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 px-6">إلغاء</AlertDialogCancel>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
