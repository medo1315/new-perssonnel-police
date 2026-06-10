import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { BulkActionsBar } from '@/components/bulk-actions/BulkActionsBar';
import { BulkConfirmDialog } from '@/components/bulk-actions/BulkConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { formatDateArabic, toArabicNumerals } from '@/lib/utils';
import { RestFormDialog } from './RestFormDialog';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { Building2, CalendarRange, Clock, Database, Filter, Plus, RotateCcw, ShieldAlert, Trash2, X, ClipboardList, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface DefaultDepartmentOption {
    id: number;
    name: string;
}

interface SubDepartmentOption {
    id: number;
    name: string;
    parent_id?: number | null;
}

interface RestRecord {
    id: number;
    personnel_id: number;
    department_id: number;
    sub_department_id?: number | null;
    personnel_name: string;
    rank: string;
    police_number: string | number;
    department_name: string;
    sub_department_name: string | null;
    from_date: string;
    to_date: string;
    duration: number;
    is_active: boolean;
    created_at: string;
}

interface Props {
    defaultDepartment: DefaultDepartmentOption | null;
    defaultSubDepartments: SubDepartmentOption[];
    counts: {
        current: number;
        history: number;
    };
    currentRests: RestRecord[];
    restHistory: RestRecord[];
}

type HistoryStatusFilter = 'all' | 'active' | 'ended';

const HISTORY_STATUS_OPTIONS: SelectOption[] = [
    { value: 'all', label: 'كل الحالات' },
    { value: 'active', label: 'السارية الآن' },
    { value: 'ended', label: 'المنتهية' },
];

const isHistoryStatusFilter = (value: string | null): value is HistoryStatusFilter => {
    return value === 'all' || value === 'active' || value === 'ended';
};

const matchesDateRange = (record: RestRecord, fromDate: string, toDate: string) => {
    if (fromDate && record.to_date < fromDate) {
        return false;
    }

    if (toDate && record.from_date > toDate) {
        return false;
    }

    return true;
};

export default function RestsIndex({
    defaultDepartment,
    defaultSubDepartments,
    counts,
    currentRests,
    restHistory,
}: Props) {
    const { can } = usePermissions();
    const canBulkDelete = can('delete-rests');
    const [activeTab, setActiveTab] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('tab') || 'current';
    });
    const [search, setSearch] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });
    const [subDepartmentFilter, setSubDepartmentFilter] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('sub_department_id') || '';
    });
    const [fromDateFilter, setFromDateFilter] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('from_date') || '';
    });
    const [toDateFilter, setToDateFilter] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('to_date') || '';
    });
    const [historyStatusFilter, setHistoryStatusFilter] = useState<HistoryStatusFilter>(() => {
        const params = new URLSearchParams(window.location.search);
        const status = params.get('history_status');
        return isHistoryStatusFilter(status) ? status : 'all';
    });
    const [isFiltersOpen, setIsFiltersOpen] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return Boolean(
            params.get('sub_department_id')
            || params.get('from_date')
            || params.get('to_date')
            || params.get('history_status'),
        );
    });
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingRest, setEditingRest] = useState<RestRecord | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<RestRecord | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);
    const restHistoryRef = useRef<RestRecord[]>(restHistory);
    const currentRestsRef = useRef<RestRecord[]>(currentRests);
    const bulkSelection = useBulkSelection<RestRecord>({
        resetDeps: [activeTab, search, subDepartmentFilter, fromDateFilter, toDateFilter, historyStatusFilter],
    });

    useEffect(() => {
        restHistoryRef.current = restHistory;
        currentRestsRef.current = currentRests;
    }, [restHistory, currentRests]);

    useEffect(() => {
        const url = new URL(window.location.href);
        url.searchParams.set('tab', activeTab);

        if (search.trim()) {
            url.searchParams.set('search', search);
        } else {
            url.searchParams.delete('search');
        }

        if (subDepartmentFilter) {
            url.searchParams.set('sub_department_id', subDepartmentFilter);
        } else {
            url.searchParams.delete('sub_department_id');
        }

        if (fromDateFilter) {
            url.searchParams.set('from_date', fromDateFilter);
        } else {
            url.searchParams.delete('from_date');
        }

        if (toDateFilter) {
            url.searchParams.set('to_date', toDateFilter);
        } else {
            url.searchParams.delete('to_date');
        }

        if (historyStatusFilter !== 'all') {
            url.searchParams.set('history_status', historyStatusFilter);
        } else {
            url.searchParams.delete('history_status');
        }

        window.history.replaceState(window.history.state, '', url.toString());
    }, [activeTab, fromDateFilter, historyStatusFilter, search, subDepartmentFilter, toDateFilter]);

    useEffect(() => {
        const handlePopState = () => {
            const params = new URLSearchParams(window.location.search);
            setActiveTab(params.get('tab') || 'current');
            setSearch(params.get('search') || '');
            setSubDepartmentFilter(params.get('sub_department_id') || '');
            setFromDateFilter(params.get('from_date') || '');
            setToDateFilter(params.get('to_date') || '');

            const status = params.get('history_status');
            setHistoryStatusFilter(isHistoryStatusFilter(status) ? status : 'all');
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);
    useEffect(() => {
        const handleClick = (e: Event) => {
            const target = e.target as HTMLElement;

            const personLink = target.closest('[data-action="view-person"]');
            if (personLink) {
                const personId = personLink.getAttribute('data-person-id');
                if (personId) {
                    router.visit(route('personnel.view', { id: personId }));
                }
                return;
            }

            const editButton = target.closest('[data-action="edit-rest"]');
            if (editButton) {
                const restId = Number(editButton.getAttribute('data-rest-id'));
                const rest =
                    currentRestsRef.current.find((record) => record.id === restId) ||
                    restHistoryRef.current.find((record) => record.id === restId);

                if (rest) {
                    setEditingRest(rest);
                    setIsFormOpen(true);
                }
                return;
            }

            const deleteButton = target.closest('[data-action="delete-rest"]');
            if (deleteButton) {
                const restId = Number(deleteButton.getAttribute('data-rest-id'));
                const rest =
                    currentRestsRef.current.find((record) => record.id === restId) ||
                    restHistoryRef.current.find((record) => record.id === restId);
                if (rest) {
                    setDeleteTarget(rest);
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const handleRefresh = () => {
        router.get(
            route('rests.index'),
            {
                tab: activeTab,
                ...(search.trim() ? { search } : {}),
                ...(subDepartmentFilter ? { sub_department_id: subDepartmentFilter } : {}),
                ...(fromDateFilter ? { from_date: fromDateFilter } : {}),
                ...(toDateFilter ? { to_date: toDateFilter } : {}),
                ...(historyStatusFilter !== 'all' ? { history_status: historyStatusFilter } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setIsDeleting(true);
        try {
            const response = await axios.delete(route('rests.destroy', deleteTarget.id));
            toast.success(response.data.message);
            setDeleteTarget(null);
            handleRefresh();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف الراحة');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleBulkDelete = async () => {
        const ids = bulkSelection.selectedNumberIds;
        if (ids.length === 0) return;

        setIsBulkDeleting(true);
        try {
            const response = await axios.post(route('rests.bulk-delete'), { ids });
            toast.success(response.data?.message || 'تم حذف سجلات الراحة المحددة بنجاح');
            bulkSelection.clearSelection();
            setBulkDeleteOpen(false);
            handleRefresh();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف سجلات الراحة المحددة');
        } finally {
            setIsBulkDeleting(false);
        }
    };

    const subDepartmentOptions = useMemo<SelectOption[]>(() => {
        return defaultSubDepartments.map((subDepartment) => ({
            value: String(subDepartment.id),
            label: subDepartment.name,
        }));
    }, [defaultSubDepartments]);

    const selectedSubDepartmentName = useMemo(() => {
        return defaultSubDepartments.find((subDepartment) => String(subDepartment.id) === subDepartmentFilter)?.name || '';
    }, [defaultSubDepartments, subDepartmentFilter]);

    const getFamilyIds = useMemo(() => {
        if (!subDepartmentFilter) return null;
        const filterId = Number(subDepartmentFilter);
        const ids = [filterId];

        const findChildren = (parentId: number) => {
            defaultSubDepartments.forEach(sd => {
                if (sd.parent_id === parentId) {
                    ids.push(sd.id);
                    findChildren(sd.id);
                }
            });
        };

        findChildren(filterId);
        return ids;
    }, [subDepartmentFilter, defaultSubDepartments]);

    const filteredCurrentRests = useMemo(() => {
        return currentRests.filter((record) => {
            const matchesSubDepartment = !subDepartmentFilter ||
                (record.sub_department_id && getFamilyIds?.includes(Number(record.sub_department_id)));
            return matchesSubDepartment && matchesDateRange(record, fromDateFilter, toDateFilter);
        });
    }, [currentRests, fromDateFilter, subDepartmentFilter, toDateFilter, getFamilyIds]);

    const filteredHistory = useMemo(() => {
        return restHistory.filter((record) => {
            const matchesSubDepartment = !subDepartmentFilter ||
                (record.sub_department_id && getFamilyIds?.includes(Number(record.sub_department_id)));
            const matchesStatus = historyStatusFilter === 'all'
                || (historyStatusFilter === 'active' && record.is_active)
                || (historyStatusFilter === 'ended' && !record.is_active);

            return matchesSubDepartment && matchesStatus && matchesDateRange(record, fromDateFilter, toDateFilter);
        });
    }, [fromDateFilter, historyStatusFilter, restHistory, subDepartmentFilter, toDateFilter, getFamilyIds]);

    const hasActiveFilters = Boolean(
        search.trim()
        || subDepartmentFilter
        || fromDateFilter
        || toDateFilter
        || historyStatusFilter !== 'all',
    );

    const resetFilters = () => {
        setSearch('');
        setSubDepartmentFilter('');
        setFromDateFilter('');
        setToDateFilter('');
        setHistoryStatusFilter('all');
        setIsFiltersOpen(false);
    };

    const tableColumns = useMemo(() => {
        const baseColumns = [
            {
                title: 'م',
                data: null,
                className: 'text-center font-bold w-12',
                searchable: false,
                render: (_data: any, _type: any, _row: any, meta: any) => toArabicNumerals(meta.row + 1),
            },
            {
                title: 'الفرد',
                data: 'personnel_name',
                className: 'min-w-[180px] text-right',
                render: (_data: any, _type: any, row: RestRecord) => `
                    <div class="flex flex-col text-right">
                        <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-action="view-person" data-person-id="${row.personnel_id}">
                            ${row.personnel_name}
                        </span>
                        <span class="text-xs text-slate-500 font-bold">${row.rank}</span>
                    </div>
                `,
            },
            {
                title: 'رقم الشرطة',
                data: 'police_number',
                className: 'text-center min-w-[110px] font-bold',
                render: (data: any) => toArabicNumerals(data || '-'),
            },
            {
                title: 'الجهة',
                data: 'department_name',
                className: 'min-w-[160px] text-center font-bold',
            },
            {
                title: 'الجهة الفرعية',
                data: 'sub_department_name',
                className: 'min-w-[140px] text-center',
                render: (data: any) => data || '-',
            },
            {
                title: 'من',
                data: 'from_date',
                className: 'text-center min-w-[120px] font-bold',
                render: (data: any) => formatDateArabic(data),
            },
            {
                title: 'إلى',
                data: 'to_date',
                className: 'text-center min-w-[120px] font-bold',
                render: (data: any) => formatDateArabic(data),
            },
            {
                title: 'المدة',
                data: 'duration',
                className: 'text-center min-w-[100px]',
                render: (data: any) => `
                    <span class="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        ${toArabicNumerals(data)} يوم
                    </span>
                `,
            },
        ];

        const historyOnlyColumn = {
            title: 'الحالة',
            data: 'is_active',
            className: 'text-center min-w-[110px]',
            render: (data: boolean) => data
                ? '<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">سارية الآن</span>'
                : '<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">منتهية</span>',
        };

        const actionColumn = (can('edit-rests') || can('delete-rests')) ? [{
            title: 'الإجراءات',
            data: null,
            className: 'text-center min-w-[120px]',
            orderable: false,
            searchable: false,
            render: (_data: any, _type: any, row: RestRecord) => `
                <div class="flex items-center justify-center gap-2">
                    ${can('edit-rests') ? `<button data-action="edit-rest" data-rest-id="${row.id}" class="p-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white border border-amber-200 transition-all shadow-sm" title="تعديل">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/></svg>
                    </button>` : ''}
                    ${can('delete-rests') ? `<button data-action="delete-rest" data-rest-id="${row.id}" class="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 transition-all shadow-sm" title="حذف">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                    </button>` : ''}
                </div>
            `,
        }] : [];

        return {
            current: [...baseColumns, ...actionColumn],
            history: [...baseColumns, historyOnlyColumn, ...actionColumn],
        };
    }, [can]);

    const tableColumnsWithSelection = useMemo(() => ({
        current: canBulkDelete ? [bulkSelection.selectionColumn, ...tableColumns.current] : tableColumns.current,
        history: canBulkDelete ? [bulkSelection.selectionColumn, ...tableColumns.history] : tableColumns.history,
    }), [bulkSelection.selectionColumn, canBulkDelete, tableColumns]);

    const currentBulkRows = activeTab === 'current' ? filteredCurrentRests : filteredHistory;

    if (!can('view-rests')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الراحات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="الراحات" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الراحات"
                    description="تسجيل ومتابعة الراحات الحالية والسجل الكامل"
                    pageInfo={{
                        title: 'إدارة الراحات',
                        description: 'هذه الصفحة تُستخدم لتسجيل راحات الأفراد ومتابعة السجل الكامل لها. الراحة هي فترة عدم عمل محددة المدة لأسباب داخلية أو تنظيمية.',
                        sections: [
                            {
                                title: 'التبويبات',
                                icon: '📑',
                                items: [
                                    'الراحة الحالية: يعرض الأفراد المتواجدين في راحة حالياً.',
                                    'السجل الكامل: يعرض جميع سجلات الراحة السابقة والحالية مع إمكانية الفلترة.',
                                ]
                            },
                            {
                                title: 'الإجراءات',
                                icon: '⚙️',
                                items: [
                                    'زر "تسجيل راحة" لتسجيل راحة فرد جديد.',
                                    'يمكن تعديل أو حذف سجل راحة من خلال الأزرار في الجدول.',
                                    'يمكن تحديد عدة سجلات وحذفها جماعياً.',
                                ]
                            },
                        ],
                        tips: [
                            'استخدم فلتر الجهة الفرعية لعرض راحات وحدة معينة فقط.',
                            'انقر على اسم الفرد للانتقال لملفه الشخصي.',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">إدارة الراحات</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                تسجيل راحات الأفراد حسب الجهة ومتابعة الحالية والسجل الكامل
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Clock className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">الراحات الحالية</div>
                                    <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{toArabicNumerals(counts.current)}</div>
                                </div>
                            </div>
                            <Badge className="bg-blue-50 text-blue-700 border-blue-200">سارية الآن</Badge>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center">
                                    <Database className="w-6 h-6" />
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">إجمالي السجل</div>
                                    <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{toArabicNumerals(counts.history)}</div>
                                </div>
                            </div>
                            <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-slate-200">كل الفترات</Badge>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-b from-white to-slate-50/80 pb-6 dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-900/40">
                        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                            <div className="space-y-3 text-right">
                                <div className="space-y-1">
                                    <CardTitle className="text-xl font-bold">سجل الراحات</CardTitle>
                                    <CardDescription>
                                        يمكنك التبديل بين الراحات السارية حالياً وبين السجل الكامل مع فلترة الجهة والفترة الزمنية.
                                    </CardDescription>
                                </div>
                                <div className="flex flex-wrap items-center justify-start gap-2">
                                    <Badge variant="outline" className="rounded-full border-blue-200 bg-blue-50 px-3 py-1 text-blue-700">
                                        {activeTab === 'current'
                                            ? `${toArabicNumerals(filteredCurrentRests.length)} راحة حالية`
                                            : `${toArabicNumerals(filteredHistory.length)} سجل مطابق`}
                                    </Badge>
                                    {defaultDepartment && (
                                        <Badge variant="outline" className="rounded-full border-slate-200 bg-white px-3 py-1 text-slate-700 dark:bg-slate-900">
                                            <Building2 className="ml-1 h-3.5 w-3.5" />
                                            {defaultDepartment.name}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">


                                {can('add-rests') && (
                                    <Button
                                        onClick={() => {
                                            setEditingRest(null);
                                            setIsFormOpen(true);
                                        }}
                                        disabled={!defaultDepartment}
                                        className="h-12 rounded-2xl bg-blue-600 px-6 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400 shadow-md shadow-blue-200 transition-all font-bold"
                                    >
                                        <Plus className="w-4 h-4 ml-2" />
                                        تسجيل راحة
                                    </Button>
                                )}
                            </div>
                        </div>

                    </CardHeader>

                    <CardContent className="space-y-6 p-6">
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" dir="rtl">
                            <TabsList className="mb-4 grid h-14 w-full grid-cols-2 rounded-2xl bg-slate-50 p-2 dark:bg-slate-800">
                                <TabsTrigger
                                    value="current"
                                    className="flex items-center gap-2 rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                                >
                                    <Clock className="w-4 h-4" />
                                    الراحة الحالية
                                </TabsTrigger>
                                <TabsTrigger
                                    value="history"
                                    className="flex items-center gap-2 rounded-xl data-[state=active]:bg-slate-700 data-[state=active]:text-white"
                                >
                                    <Database className="w-4 h-4" />
                                    السجل الكامل
                                </TabsTrigger>
                            </TabsList>

                            <div className="mt-6 mb-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:min-w-[440px] lg:justify-start">
                                <Button
                                    type="button"
                                    // variant={isFiltersOpen ? 'default' : 'outline'}
                                    onClick={() => setIsFiltersOpen((prev) => !prev)}
                                    className="h-12 rounded-2xl px-4 bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                                >
                                    <Filter className="w-4 h-4" />
                                </Button>
                                <div className="relative min-w-[280px] flex-1">
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="ابحث بالاسم أو الجهة أو رقم الشرطة..."
                                        className="h-12 rounded-2xl border-slate-300 bg-white/90 pr-4 pl-12 text-right shadow-sm"
                                    />
                                    {search && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setSearch('')}
                                            className="absolute left-2 top-1/2 h-8 -translate-y-1/2 px-2 text-slate-500"
                                        >
                                            <X className="ml-1 w-4 h-4" />
                                            إلغاء
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {isFiltersOpen && (
                                <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/40 mb-6">
                                    <div className="mb-4 flex flex-col gap-3 text-right lg:flex-row lg:items-right lg:justify-between">

                                        <div className="flex flex-wrap items-center justify-end gap-2">
                                            {selectedSubDepartmentName && (
                                                <Badge variant="outline" className="rounded-full border-blue-200 bg-white px-3 py-1 text-blue-700 dark:bg-slate-900">
                                                    {selectedSubDepartmentName}
                                                </Badge>
                                            )}
                                            {(fromDateFilter || toDateFilter) && (
                                                <Badge variant="outline" className="rounded-full border-slate-200 bg-white px-3 py-1 text-slate-700 dark:bg-slate-900">
                                                    <CalendarRange className="ml-1 h-3.5 w-3.5" />
                                                    {fromDateFilter ? formatDateArabic(fromDateFilter) : 'بداية مفتوحة'}
                                                    {' - '}
                                                    {toDateFilter ? formatDateArabic(toDateFilter) : 'نهاية مفتوحة'}
                                                </Badge>
                                            )}
                                            {hasActiveFilters && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={resetFilters}
                                                    className="h-10 rounded-2xl px-4"
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                    إعادة التعيين
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                                        <div className="space-y-2 text-right">
                                            <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                                <Building2 className="h-4 w-4 text-blue-600" />
                                                الجهة الفرعية
                                            </label>
                                            <ReactSelect
                                                options={subDepartmentOptions}
                                                value={subDepartmentFilter}
                                                onChange={(value: string) => setSubDepartmentFilter(value || '')}
                                                placeholder={defaultSubDepartments.length > 0 ? 'كل الجهات الفرعية' : 'لا توجد جهات فرعية'}
                                                isDisabled={defaultSubDepartments.length === 0}
                                                className="text-right"
                                            />
                                        </div>

                                        <div className="space-y-2 text-right">
                                            <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                                <Clock className="h-4 w-4 text-blue-600" />
                                                حالة السجل
                                            </label>
                                            {activeTab === 'history' ? (
                                                <ReactSelect
                                                    options={HISTORY_STATUS_OPTIONS}
                                                    value={historyStatusFilter}
                                                    onChange={(value: string) => setHistoryStatusFilter(isHistoryStatusFilter(value) ? value : 'all')}
                                                    placeholder="كل الحالات"
                                                    className="text-right"
                                                />
                                            ) : (
                                                <div className="flex h-10 items-center justify-end rounded-2xl border border-blue-100 bg-blue-50 px-4 text-sm font-medium text-blue-700">
                                                    هذا التبويب يعرض السارية الآن فقط
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2 text-right">
                                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">من تاريخ</label>
                                            <MyDatePicker
                                                value={fromDateFilter}
                                                onChange={setFromDateFilter}
                                            />
                                        </div>

                                        <div className="space-y-2 text-right">
                                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">إلى تاريخ</label>
                                            <MyDatePicker
                                                value={toDateFilter}
                                                onChange={setToDateFilter}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <TabsContent value="current" className="mt-0">
                                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="text-right">
                                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">الأفراد الموجودون في راحة الآن</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">كل الراحة التي تغطي تاريخ اليوم الحالي بعد تطبيق الفلاتر المختارة</p>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-end gap-2">
                                        <Badge className="bg-blue-50 text-blue-700 border-blue-200">
                                            {toArabicNumerals(filteredCurrentRests.length)} فرد
                                        </Badge>
                                        {search && (
                                            <Badge variant="outline" className="border-slate-200 bg-white text-slate-700 dark:bg-slate-900">
                                                بحث: {search}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <CustomDataTable
                                    data={filteredCurrentRests}
                                    columns={tableColumnsWithSelection.current}
                                    search={search}
                                    onDraw={bulkSelection.syncSelectionControls}
                                    options={{
                                        disableScrollY: true,
                                        dom: 't<"mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"lip>',
                                        pageLength: 25,
                                        ordering: true,
                                    } as any}
                                />
                            </TabsContent>

                            <TabsContent value="history" className="mt-0">
                                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="text-right">
                                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">السجل الكامل للراحات</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">يشمل الحالي والمنتهي مع حالة كل سجل بعد تطبيق الفلاتر المختارة</p>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-end gap-2">
                                        <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-slate-200">
                                            {toArabicNumerals(filteredHistory.length)} سجل
                                        </Badge>
                                        {historyStatusFilter !== 'all' && (
                                            <Badge variant="outline" className="border-slate-200 bg-white text-slate-700 dark:bg-slate-900">
                                                {HISTORY_STATUS_OPTIONS.find((option) => option.value === historyStatusFilter)?.label}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <CustomDataTable
                                    data={filteredHistory}
                                    columns={tableColumnsWithSelection.history}
                                    search={search}
                                    onDraw={bulkSelection.syncSelectionControls}
                                    options={{
                                        disableScrollY: true,
                                        dom: 't<"mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"lip>',
                                        pageLength: 25,
                                        ordering: true,
                                        order: [[5, 'desc']],
                                    } as any}
                                />
                            </TabsContent>
                        </Tabs>
                        {canBulkDelete && (
                            <BulkActionsBar
                                selectedCount={bulkSelection.selectedCount}
                                onClear={bulkSelection.clearSelection}
                                onSelectAll={() => bulkSelection.selectIds(currentBulkRows.map((record) => record.id))}
                                selectAllLabel="تحديد كل نتائج الفلترة"
                                actions={[
                                    {
                                        key: 'delete',
                                        label: 'حذف المحدد',
                                        icon: <Trash2 className="h-4 w-4" />,
                                        variant: 'destructive',
                                        onClick: () => setBulkDeleteOpen(true),
                                    },
                                ]}
                            />
                        )}
                    </CardContent>
                </Card>

                <RestFormDialog
                    open={isFormOpen}
                    onClose={() => {
                        setIsFormOpen(false);
                        setEditingRest(null);
                    }}
                    onSuccess={handleRefresh}
                    defaultDepartment={defaultDepartment}
                    subDepartments={defaultSubDepartments}
                    rest={editingRest}
                />

                <BulkConfirmDialog
                    open={bulkDeleteOpen}
                    onOpenChange={setBulkDeleteOpen}
                    title="تأكيد حذف السجلات المحددة"
                    description={`سيتم حذف ${toArabicNumerals(bulkSelection.selectedCount)} سجل راحة نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
                    confirmLabel="حذف المحدد"
                    destructive
                    processing={isBulkDeleting}
                    onConfirm={handleBulkDelete}
                />

                <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                    <AlertDialogContent dir="rtl" className="max-w-md rounded-2xl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="flex items-center gap-2">
                                <Trash2 className="w-5 h-5 text-red-500" />
                                تأكيد حذف الراحة
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                سيتم حذف سجل الراحة الخاص بالفرد{' '}
                                <span className="font-bold text-slate-700 dark:text-slate-200">
                                    {deleteTarget?.personnel_name}
                                </span>
                                . لا يمكن التراجع عن هذا الإجراء.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex flex-row-reverse gap-3">
                            <AlertDialogAction
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
                            >
                                {isDeleting ? 'جاري الحذف...' : 'نعم، احذف'}
                            </AlertDialogAction>
                            <AlertDialogCancel className="rounded-xl">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}
