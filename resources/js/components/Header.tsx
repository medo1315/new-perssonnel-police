import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Bell, Moon, Sun, AlertCircle, Info, CheckCircle2, Check, CheckCheck, Maximize, Minimize } from 'lucide-react';
import { route } from 'ziggy-js';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { type SharedData } from '@/types';
import { useAppearance } from '@/hooks/use-appearance';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { useNotifications } from '@/contexts/NotificationContext';

interface NotificationItem {
  id: number;
  type: 'warning' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  read: boolean;
  category: string;
  created_at: string;
}

interface ExtendedSharedData extends SharedData {
  globalNotifications: {
    unreadCount: number;
    recent: NotificationItem[];
  };
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { appearance, updateAppearance } = useAppearance();

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  // Determine if dark mode is currently active
  const isDarkMode = appearance === 'dark' ||
    (appearance === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Toggle between light and dark (not system)
  const toggleDarkMode = () => {
    if (appearance === 'dark') {
      updateAppearance('light');
    } else {
      updateAppearance('dark');
    }
  };

  const { auth } = usePage<SharedData>().props;
  const { unreadCount, recent: recentNotifications, markAsRead, markAllAsRead } = useNotifications();
  const user = auth.user;

  const handleNotificationClick = (id: number) => {
    markAsRead(id);
    setOpen(false);
    router.visit(route('notifications'));
  };

  return (
    <header className="h-16 flex-shrink-0 sticky top-0 left-0 right-0 border-b bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm z-50 w-full">
      <div className="h-full px-3 sm:px-4 md:px-6 flex items-center justify-between w-full max-w-full">
        {/* الجانب الأيمن - معلومات النظام */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="h-7 sm:h-9 w-1 sm:w-1.5 bg-gradient-to-b from-blue-700 to-blue-500 rounded-full"></div>
          <div className="text-right">
            <h3 className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-bold">
                {usePage<SharedData>().props.defaultDepartment?.name || 'شئون الأفراد'}
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 hidden sm:block font-medium">
              {usePage<SharedData>().props.defaultDepartment?.header_center_text?.split('\n')[0] || ''}
            </p>
          </div>
        </div>

        {/* الجانب الأيسر - التاريخ والإشعارات */}
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
          <div className="hidden md:block text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg border border-slate-200 dark:border-slate-700">
            {formatDateArabic(new Date())}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 hidden sm:flex"
            title={isFullscreen ? 'تصغير الشاشة' : 'ملء الشاشة'}
          >
            {isFullscreen ? (
              <Minimize className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-300" />
            ) : (
              <Maximize className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-300" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-300" />
            ) : (
              <Moon className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-300" />
            )}
          </Button>
          {auth.permissions.includes('view-notifications') && (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 dark:text-slate-300" />
                  {unreadCount > 0 && (
                    <Badge className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-red-500 hover:bg-red-600 text-[9px] font-bold rounded-full leading-none">
                      {toArabicNumerals(unreadCount)}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[calc(100vw-2rem)] sm:w-80 p-0 dark:bg-slate-900 dark:border-slate-800" align="end" sideOffset={8}>
                <div className="flex flex-col p-4 border-b dark:border-slate-800 gap-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold dark:text-slate-100">الإشعارات</h2>
                    <h3 className="text-sm text-slate-500 dark:text-slate-400">
                      {unreadCount > 0 ? `${toArabicNumerals(unreadCount)} إشعار جديد` : 'الإشعارات'}
                    </h3>
                  </div>
                  {unreadCount > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center justify-center gap-2 h-9"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAllAsRead();
                      }}
                    >
                      <CheckCheck className="w-4 h-4" />
                      <span>تحديد الكل كمقروء</span>
                    </Button>
                  )}
                </div>
                <ScrollArea className="h-[400px]">
                  <div className="p-2">
                    {recentNotifications.length > 0 ? (
                      recentNotifications.map((notification, index) => (
                        <div key={notification.id}>
                          <div
                            onClick={() => handleNotificationClick(notification.id)}
                            className={`p-3 rounded-lg cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''
                              }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-1 flex-shrink-0">
                                {notification.type === 'warning' ? (
                                  <AlertCircle className="w-4 h-4 text-amber-500" />
                                ) : notification.type === 'success' ? (
                                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                                ) : (
                                  <Info className="w-4 h-4 text-blue-500" />
                                )}
                              </div>
                              <div className="flex-1 text-right">
                                <div className="flex items-center justify-between mb-1">
                                  <h4
                                    className={`text-sm ${!notification.read
                                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                                      : 'font-medium text-slate-700 dark:text-slate-300'
                                      }`}
                                  >
                                    {notification.title}
                                  </h4>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                      {new Date(notification.created_at).toLocaleTimeString('ar-EG-u-nu-arab', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {!notification.read && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 rounded-lg bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          markAsRead(notification.id);
                                        }}
                                        title="تحديد كمقروء"
                                      >
                                        <Check className="w-4 h-4" strokeWidth={3} />
                                      </Button>
                                    )}

                                  </div>

                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1 text-right">
                                  {notification.message}
                                </p>
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                    {formatDateArabic(notification.created_at)}
                                  </span>
                              </div>
                            </div>
                          </div>
                          {index < recentNotifications.length - 1 && (
                            <Separator className="my-2 dark:bg-slate-800" />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                        لا توجد إشعارات حالياً
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-3 border-t dark:border-slate-800">
                  <Button
                    variant="ghost"
                    className="w-full text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    onClick={() => {
                      setOpen(false);
                      router.visit(route('notifications'));
                    }}
                  >
                    عرض جميع الإشعارات
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
    </header>
  );
}
