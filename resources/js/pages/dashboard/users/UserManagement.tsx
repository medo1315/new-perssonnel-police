import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { CustomDataTable } from '@/components/ui/data-table';
import { toast } from 'sonner';
import { exportToCsv } from '../utils/exportCsv';
import { UserPlus, User, Download, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import { router } from '@inertiajs/react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { usePermissions, PermissionGate } from '@/hooks/usePermissions';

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

interface UserManagementProps {
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export function UserManagement({ searchQuery = '', setSearchQuery }: UserManagementProps) {
  const { can } = usePermissions();
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);
  // Use local state only if not controlled from parent
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  // If setSearchQuery is provided, we're in controlled mode - use props
  // Otherwise, use local state for uncontrolled mode
  const isControlled = setSearchQuery !== undefined;
  const effectiveSearchQuery = isControlled ? searchQuery : localSearchQuery;
  const effectiveSetSearchQuery = isControlled ? setSearchQuery : setLocalSearchQuery;
  const dataTableRef = useRef<any>(null);
  const searchRef = useRef<string>('');

  useEffect(() => {
    searchRef.current = effectiveSearchQuery;
  }, [effectiveSearchQuery]);

  // Refresh DataTable
  const refreshTable = () => {
    if (dataTableRef.current) {
      const api = dataTableRef.current.getApi?.();
      if (api) {
        api.ajax.reload();
      }
    }
  };

  // Handle Delete User
  const handleDeleteUser = async (userId: number) => {
    try {
      const response = await axios.delete(`/users/${userId}`);
      if (response.data.success) {
        toast.success(response.data.message);
        refreshTable();
      }
    } catch (error: any) {
      toast.error('حدث خطأ أثناء حذف المستخدم');
    }
    setDeleteUserId(null);
  };

  // Handle Toggle Status
  const handleToggleStatus = async (userId: number) => {
    try {
      const response = await axios.patch(`/users/${userId}/toggle-status`);
      if (response.data.success) {
        toast.success(response.data.message);
        refreshTable();
      }
    } catch (error: any) {
      toast.error('حدث خطأ أثناء تغيير حالة المستخدم');
    }
  };

  // Bind action button events
  useEffect(() => {
    const handleClick = async (e: Event) => {
      const target = e.target as HTMLElement;
      const button = target.closest('.action-btn');
      if (!button) return;

      const row = button.closest('[data-user-id]');
      if (!row) return;

      const userId = Number(row.getAttribute('data-user-id'));

      if (button.classList.contains('edit-btn')) {
        // Navigate to edit page
        router.visit(`/users/${userId}/edit`);
      } else if (button.classList.contains('toggle-btn')) {
        handleToggleStatus(userId);
      } else if (button.classList.contains('delete-btn')) {
        setDeleteUserId(userId);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleExportCsv = () => {
    // Export will need to fetch all data first
    toast.info('جاري تحميل البيانات للتصدير...');
    axios.get('/users/all?length=-1').then(response => {
      const users = response.data.data || [];
      exportToCsv('users.csv', users.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        department: u.department,
        status: u.status,
        created_at: u.created_at,
      })));
      toast.success('تم التصدير بنجاح');
    }).catch(() => {
      toast.error('حدث خطأ أثناء التصدير');
    });
  };

  if (!can('view-users')) {
    return (
      <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
        <div className="text-center space-y-4">
          <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
            <ShieldAlert className="w-12 h-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض المستخدمين</h2>
          <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* شريط البحث والإضافة */}
      <Card className="border-0 shadow-lg dark:bg-slate-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            {/* --- مجموعة البحث (تأخذ المساحة المتبقية) --- */}
            <div className="flex-1">
              <Input
                type="text"
                placeholder="ابحث باسم أو بريد إلكتروني..."
                value={effectiveSearchQuery}
                onChange={(e) => effectiveSetSearchQuery(e.target.value)}
                className="h-12 text-base border-2 border-slate-300 focus:border-blue-600 focus:ring-blue-600"
              />
            </div>
            <Button className="bg-green-600 hover:bg-green-700 gap-2 h-12" onClick={handleExportCsv}>
              <Download className="w-4 h-4" />
              استخراج Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* جدول المستخدمين */}
      <Card className="border-0 shadow-lg dark:bg-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 text-right">
          <div className="flex justify-between items-center" dir="rtl">
            <CardTitle className="flex items-center gap-2 flex-row-reverse">
              المستخدمين المسجلين
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </CardTitle>

            <PermissionGate permission="add-users">
              <Button
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30 flex-row-reverse gap-2"
                onClick={() => router.visit('/users/add')}
              >
                <UserPlus className="w-5 h-5" />
                إضافة مستخدم
              </Button>
            </PermissionGate>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <CustomDataTable
            ref={dataTableRef}
            search={effectiveSearchQuery}
            columns={[
              {
                title: 'المستخدم',
                data: 'name',
                render: (_data: any, _type: any, row: any) => {
                  return `
                    <div class="flex flex-col">
                      <p class="font-medium text-slate-900 dark:text-slate-100">${row.name}</p>
                      <p class="text-sm text-slate-500 dark:text-slate-400">${row.email}</p>
                    </div>
                  `;
                },
                orderable: true,
              },
              {
                title: 'الجهة',
                data: 'department',
                render: (data: any) => {
                  return `<p class="text-sm text-slate-600 dark:text-slate-300">${data || '-'}</p>`;
                },
                orderable: true,
              },
              {
                title: 'الدور',
                data: 'role_display_name',
                className: 'text-center',
                render: (data: any) => {
                  if (!data || data === 'بدون دور') {
                    return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">بدون دور</span>`;
                  }
                  const colorClass = data === 'ضابط'
                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 font-bold'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 font-bold';
                  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm ${colorClass}">${data}</span>`;
                },
                orderable: true,
              },
              {
                title: 'الحالة',
                data: 'status',
                className: 'text-center',
                render: (data: any) => {
                  const isActive = data === 'active';
                  const colorClass = isActive
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
                  const text = isActive ? 'نشط' : 'معطل';
                  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-bold ${colorClass}">${text}</span>`;
                },
                orderable: true,
              },
              {
                title: 'تاريخ الإنشاء',
                data: 'created_at',
                className: 'text-center',
                render: (data: any) => {
                  return `<span class="text-sm font-bold text-slate-800 dark:text-slate-200">${formatDateArabic(data)}</span>`;
                },
                orderable: true,
              },
              {
                title: 'الإجراءات',
                data: 'id' as any,
                className: 'text-center',
                render: (_data: any, _type: any, row: any) => {
                  const canEdit = can('edit-users');
                  const canDelete = can('delete-users');

                  const editBtn = canEdit ? `
                    <button class="action-btn edit-btn p-2 rounded hover:bg-blue-50 text-blue-600 dark:hover:bg-blue-900 dark:text-blue-400" title="تعديل">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                  ` : '';

                  const toggleBtn = canEdit ? `
                    <button class="action-btn toggle-btn p-2 rounded ${row.status === 'active' ? 'hover:bg-orange-50 text-orange-600 dark:hover:bg-orange-900 dark:text-orange-400' : 'hover:bg-green-50 text-green-600 dark:hover:bg-green-900 dark:text-green-400'}" title="${row.status === 'active' ? 'تعطيل' : 'تفعيل'}">
                      ${row.status === 'active' ? 'تعطيل' : 'تفعيل'}
                    </button>
                  ` : '';

                  const deleteBtn = canDelete ? `
                    <button class="action-btn delete-btn p-2 rounded hover:bg-red-50 text-red-600 dark:hover:bg-red-900 dark:text-red-400" title="حذف">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  ` : '';

                  if (!canEdit && !canDelete) {
                    return `<span class="text-slate-400 text-sm">-</span>`;
                  }

                  return `
                    <div class="flex items-center justify-center gap-1" 
                         data-user-id="${row.id}">
                      ${editBtn}
                      ${toggleBtn}
                      ${deleteBtn}
                    </div>
                  `;
                },
                orderable: false,
                searchable: false,
              },
            ]}
            ajax="/users/all"
            pageLength={10}
            options={{
              drawCallback: function () {
                const searchTerm = searchRef.current;
                if (!searchTerm || searchTerm.trim().length === 0) return;

                let tbody: HTMLElement | null = null;
                try {
                  tbody = (this as any).api().table().body() as HTMLElement;
                } catch (e) {
                  try {
                    tbody = dataTableRef.current?.getApi?.()?.table?.()?.body?.() as HTMLElement;
                  } catch (e2) { }
                }
                if (!tbody) return;

                const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp(`(${escaped})`, 'gi');

                tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                  if (td.querySelector('.action-btn')) return;

                  const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
                  const textNodes: Text[] = [];
                  while (walker.nextNode()) {
                    textNodes.push(walker.currentNode as Text);
                  }

                  textNodes.forEach((node) => {
                    const text = node.textContent || '';
                    if (!regex.test(text)) return;
                    regex.lastIndex = 0;

                    const span = document.createElement('span');
                    span.innerHTML = text.replace(
                      regex,
                      '<mark class="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm">$1</mark>'
                    );
                    node.parentNode?.replaceChild(span, node);
                  });
                });
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Alert Dialog للحذف */}
      <AlertDialog open={deleteUserId !== null} onOpenChange={() => setDeleteUserId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription className="text-right">
              هل أنت متأكد من حذف هذا المستخدم؟ هذا الإجراء لا يمكن التراجع عنه.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={() => deleteUserId && handleDeleteUser(deleteUserId)}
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
