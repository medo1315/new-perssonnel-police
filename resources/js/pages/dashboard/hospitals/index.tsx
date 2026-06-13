import { useEffect, useMemo, useState } from 'react';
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { CustomDataTable } from '@/components/ui/data-table';
import { BulkActionsBar } from '@/components/bulk-actions/BulkActionsBar';
import { BulkConfirmDialog } from '@/components/bulk-actions/BulkConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { formatDateArabic, toArabicNumerals } from '@/lib/utils';
import { HospitalFormDialog } from '@/pages/dashboard/hospitals/HospitalFormDialog';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { Building2, CalendarRange, Clock, Database, Filter, Plus, RotateCcw, ShieldAlert, Trash2, X, Stethoscope, History, FileText, Info } from 'lucide-react';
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

interface HospitalRecord {
    id: number;
    personnel_id: number;
    department_id: number;
    sub_department_id?: number | null;
    personnel_name: string;
    rank: string;
    police_number: string | number;
    department_name: string;
    sub_department_name: string | null;
    start_date: string;
    end_date?: string | null;
    diagnosis?: string | null;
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
    currentHospitals: HospitalRecord[];
    hospitalHistory: HospitalRecord[];
}

type HistoryStatusFilter = 'all' | 'active' | 'ended';

const HISTORY_STATUS_OPTIONS: SelectOption[] = [
    { value: 'all', label: 'كل الحالات' },
    { value: 'active', label: 'الحالات الجارية' },
    { value: 'ended', label: 'حالات منتهية' },
];

const isHistoryStatusFilter = (value: string | null): value is HistoryStatusFilter => {
    return value === 'all' || value === 'active' || value === 'ended';
};

const matchesDateRange = (record: HospitalRecord, fromDate: string, toDate: string) => {
    if (fromDate && record.start_date < fromDate) {
        return false;
    }

    if (toDate && record.start_date > toDate) {
        return false;
    }

    return true;
};

const hospitalsPageInfo = {
    title: "إدارة سجلات المستشفى والخدمات الطبية",
    description: "واجهة متكاملة لتسجيل وحصر الأفراد المتواجدين بالمستشفيات ومتابعة تاريخهم الصحي.",
    sections: [
        {
            title: "تسجيل دخول جديد للمستشفى",
            content: "اضغط على زر (تسجيل دخول جديد) لإدخال الفرد، المستشفى، تاريخ الدخول، والتشخيص الطبي المبدئي."
        },
        {
            title: "الحالات الجارية مقابل الأرشيف",
            content: "تبوب الشاشة الحالات الجارية (التي لا تزال في المستشفى حالياً) وسجل الحالات التاريخية والمنتهية كاملة."
        },
        {
            title: "فلترة وبحث متقدم",
            content: "يمكنك البحث بالاسم أو رقم الشرطة، والفلترة حسب الجهة الفرعية، وتواريخ الدخول/الخروج، أو حالة السجل الجارية والمنتهية."
        },
        {
            title: "الإجراءات المتاحة والتعديل",
            content: "يمكنك تعديل بيانات الدخول، تسجيل تاريخ الخروج والشفاء الفعلي لإنهاء الحالة، أو عرض تفاصيل التشخيص وحذف القيود غير الصحيحة."
        }
    ],
    tips: [
        "يجب تسجيل تاريخ الخروج فور مغادرة الفرد للمستشفى ليعاد احتسابه تلقائياً ضمن القوة النشطة للعمل.",
        "تحديث تشخيص الحالة يساعد القيادات واللجان الطبية على اتخاذ قرارات ملائمة بشأن اللياقة الصحية وحمل السلاح.",
        "يمكن لمسؤولي النظام القيام بعمليات الحذف الجماعي (Bulk Delete) في حالة إدخال بيانات خاطئة."
    ]
};

export default function HospitalIndex({
    defaultDepartment,
    defaultSubDepartments,
    counts,
    currentHospitals,
    hospitalHistory,
}: Props) {
    const { can } = usePermissions();
    const canBulkDelete = can('delete-absences');
    const [activeTab, setActiveTab] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('tab') || 'current';
    });

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingHospital, setEditingHospital] = useState<HospitalRecord | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<HospitalRecord | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [viewingDiagnosis, setViewingDiagnosis] = useState<HospitalRecord | null>(null);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);

    // Filters state
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [subDepartmentFilter, setSubDepartmentFilter] = useState('');
    const [fromDateFilter, setFromDateFilter] = useState('');
    const [toDateFilter, setToDateFilter] = useState('');
    const [historyStatusFilter, setHistoryStatusFilter] = useState<HistoryStatusFilter>('all');

    const bulkSelection = useBulkSelection<HospitalRecord>({
        resetDeps: [activeTab, search, subDepartmentFilter, fromDateFilter, toDateFilter, historyStatusFilter],
    });


    const handleRefresh = () => {
        router.reload();
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        setIsDeleting(true);
        try {
            await axios.delete(route('hospitals.destroy', deleteTarget.id));
            toast.success('تم حذف سجل المستشفى بنجاح');
            handleRefresh();
            setDeleteTarget(null);
        } catch (error) {
            toast.error('حدث خطأ أثناء المحاولة');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleBulkDelete = async () => {
        const ids = bulkSelection.selectedNumberIds;
        if (ids.length === 0) return;

        setIsBulkDeleting(true);
        try {
            const response = await axios.post(route('hospitals.bulk-delete'), { ids });
            toast.success(response.data?.message || 'تم حذف سجلات المستشفى المحددة بنجاح');
            bulkSelection.clearSelection();
            setBulkDeleteOpen(false);
            handleRefresh();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء حذف سجلات المستشفى المحددة');
        } finally {
            setIsBulkDeleting(false);
        }
    };

    const subDepartmentOptions = useMemo<SelectOption[]>(() => {
        return [
            { value: '', label: 'كل الجهات الفرعية' },
            ...defaultSubDepartments.map((sd) => ({
                value: String(sd.id),
                label: sd.name,
            })),
        ];
    }, [defaultSubDepartments]);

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

    const filteredCurrentHospitals = useMemo(() => {
        return currentHospitals.filter((record) => {
            const matchesSearch = !search ||
                record.personnel_name.toLowerCase().includes(search.toLowerCase()) ||
                String(record.police_number).includes(search) ||
                (record.sub_department_name?.toLowerCase().includes(search.toLowerCase()) ?? false);

            const matchesSubDept = !subDepartmentFilter ||
                (record.sub_department_id && getFamilyIds?.includes(Number(record.sub_department_id)));

            const matchesDates = matchesDateRange(record, fromDateFilter, toDateFilter);

            return matchesSearch && matchesSubDept && matchesDates;
        });
    }, [currentHospitals, search, subDepartmentFilter, fromDateFilter, toDateFilter, getFamilyIds]);

    const filteredHistory = useMemo(() => {
        return hospitalHistory.filter((record) => {
            const matchesSearch = !search ||
                record.personnel_name.toLowerCase().includes(search.toLowerCase()) ||
                String(record.police_number).includes(search) ||
                (record.sub_department_name?.toLowerCase().includes(search.toLowerCase()) ?? false);

            const matchesSubDept = !subDepartmentFilter ||
                (record.sub_department_id && getFamilyIds?.includes(Number(record.sub_department_id)));

            const matchesDates = matchesDateRange(record, fromDateFilter, toDateFilter);

            let matchesHistoryStatus = true;
            if (historyStatusFilter === 'active') {
                matchesHistoryStatus = record.is_active;
            } else if (historyStatusFilter === 'ended') {
                matchesHistoryStatus = !record.is_active;
            }

            return matchesSearch && matchesSubDept && matchesDates && matchesHistoryStatus;
        });
    }, [hospitalHistory, search, subDepartmentFilter, fromDateFilter, toDateFilter, historyStatusFilter, getFamilyIds]);

    const resetFilters = () => {
        setSearch('');
        setSubDepartmentFilter('');
        setFromDateFilter('');
        setToDateFilter('');
        setHistoryStatusFilter('all');
    };

    const hasActiveFilters = search || subDepartmentFilter || fromDateFilter || toDateFilter || historyStatusFilter !== 'all';

    const tableColumns = useMemo(() => {
        const baseColumns = [
            {
                title: 'م',
                data: null,
                width: '50px',
                className: 'text-center font-bold',
                render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1)
            },
            {
                title: 'الفرد',
                data: 'personnel_name',
                className: 'min-w-[200px] text-center',
                render: (_: any, __: any, row: HospitalRecord) => `
                    <div class="flex flex-col text-right">
                        <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-action="view-person" data-person-id="${row.personnel_id}">
                            ${row.personnel_name}
                        </span>
                        <span class="text-[11px] text-slate-500 font-bold">${row.rank}</span>
                    </div>
                `
            },
            { title: 'رقم الشرطة', data: 'police_number', render: (data: any) => toArabicNumerals(data || '-'), width: '120px', className: 'text-center font-bold' },
            { title: 'الجهة الفرعية', data: 'sub_department_name', className: 'text-slate-500 font-bold text-center' },
            {
                title: 'من',
                data: 'start_date',
                width: '100px',
                className: 'text-center font-bold whitespace-nowrap',
                render: (data: any) => formatDateArabic(data)
            },
            {
                title: 'إلى',
                data: 'end_date',
                width: '100px',
                className: 'text-center font-bold whitespace-nowrap',
                render: (data: any) => formatDateArabic(data)
            },
            {
                title: 'التشخيص / الحالة',
                data: null,
                width: '120px',
                className: 'text-center',
                render: (_data: any, _type: any, row: any) => {
                    if (!row.diagnosis) return '-';
                    return `
                        <button data-action="view-diagnosis" data-hospital-id="${row.id}" class="inline-flex items-center justify-center p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm group" title="عرض التشخيص">
                             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform group-hover:scale-110"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
                        </button>
                    `;
                }
            },
        ];

        const actionColumn = (can('edit-absences') || can('delete-absences')) ? [{
            title: 'إجراءات',
            data: null,
            width: '100px',
            className: 'text-center',
            render: (_data: any, _type: any, row: any) => {
                return `
                    <div class="flex items-center justify-center gap-2">
                        ${can('edit-absences') ? `
                        <button data-action="edit-hospital" data-hospital-id="${row.id}" class="p-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white border border-amber-200 transition-all shadow-sm" title="تعديل">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/></svg>
                        </button>` : ''}
                        ${can('delete-absences') ? `
                        <button data-action="delete-hospital" data-hospital-id="${row.id}" class="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 transition-all shadow-sm" title="حذف">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                        </button>` : ''}
                    </div>
                `;
            },
        }] : [];

        return {
            current: [...baseColumns, ...actionColumn],
            history: [...baseColumns, ...actionColumn],
        };
    }, [can]);

    const tableColumnsWithSelection = useMemo(() => ({
        current: canBulkDelete ? [bulkSelection.selectionColumn, ...tableColumns.current] : tableColumns.current,
        history: canBulkDelete ? [bulkSelection.selectionColumn, ...tableColumns.history] : tableColumns.history,
    }), [bulkSelection.selectionColumn, canBulkDelete, tableColumns]);

    const currentBulkRows = activeTab === 'current' ? filteredCurrentHospitals : filteredHistory;

    useEffect(() => {
        const handleTableAction = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Handle direct personnel link (span)
            const personLink = target.closest('[data-action="view-person"]');
            if (personLink) {
                const personId = personLink.getAttribute('data-person-id');
                if (personId) {
                    router.visit(route('personnel.view', { id: personId }));
                }
                return;
            }

            // Handle buttons
            const btn = target.closest('button');
            if (!btn) return;

            const action = btn.getAttribute('data-action');
            const id = btn.getAttribute('data-hospital-id');
            if (!action || !id) return;

            const record = (activeTab === 'current' ? currentHospitals : hospitalHistory).find(r => String(r.id) === id);
            if (!record) return;

            if (action === 'edit-hospital') {
                setEditingHospital(record);
                setIsFormOpen(true);
            } else if (action === 'delete-hospital') {
                setDeleteTarget(record);
            } else if (action === 'view-diagnosis') {
                setViewingDiagnosis(record);
            }
        };

        document.addEventListener('click', handleTableAction);
        return () => document.removeEventListener('click', handleTableAction);
    }, [activeTab, currentHospitals, hospitalHistory]);

    if (!can('view-absences')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض سجلات المستشفى</h2>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="سجلات المستشفى" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="المستشفى"
                    description="تسجيل ومتابعة دخول الأفراد للمستشفيات"
                    pageInfo={hospitalsPageInfo}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">إدارة سجلات المستشفى</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                تسجيل حالات المرضى وحصر السجل الصحي للأفراد
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Stethoscope className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                    <Stethoscope className="w-6 h-6" />
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">الحالات الجارية</div>
                                    <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{toArabicNumerals(counts.current)}</div>
                                </div>
                            </div>
                            <Badge className="bg-blue-50 text-blue-700 border-blue-200">الآن بالمستشفى</Badge>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center">
                                    <History className="w-6 h-6" />
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">إجمالي السجل</div>
                                    <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{toArabicNumerals(counts.history)}</div>
                                </div>
                            </div>
                            <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-slate-200">الأرشيف الكامل</Badge>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl text-right">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-b from-white to-slate-50/80 pb-6 dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-900/40">
                        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <CardTitle className="text-xl font-bold">سجلات المرضى</CardTitle>
                                    <CardDescription>
                                        إدارة ومتابعة سجلات المتواجدين بالمستشفيات من القوة.
                                    </CardDescription>
                                </div>
                                <div className="flex flex-wrap items-center justify-start gap-2">
                                    <Badge variant="outline" className="rounded-full border-blue-200 bg-blue-50 px-3 py-1 text-blue-700">
                                        {activeTab === 'current'
                                            ? `${toArabicNumerals(filteredCurrentHospitals.length)} حالة جارية`
                                            : `${toArabicNumerals(filteredHistory.length)} سجل تاريخي`}
                                    </Badge>
                                </div>
                            </div>
                            <Button
                                onClick={() => {
                                    setEditingHospital(null);
                                    setIsFormOpen(true);
                                }}
                                disabled={!defaultDepartment}
                                className="h-12 rounded-2xl bg-blue-600 px-6 text-white hover:bg-blue-700"
                            >
                                <Plus className="w-4 h-4" />
                                تسجيل دخول جديد
                            </Button>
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
                                    الحالات الجارية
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
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                                        <div className="space-y-2">
                                            <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                                <Building2 className="h-4 w-4 text-blue-600" />
                                                الجهة الفرعية
                                            </label>
                                            <ReactSelect
                                                options={subDepartmentOptions}
                                                value={subDepartmentFilter}
                                                onChange={(value: string) => setSubDepartmentFilter(value || '')}
                                                placeholder="كل الجهات"
                                                className="text-right"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                                <Clock className="h-4 w-4 text-blue-600" />
                                                حالة السجل
                                            </label>
                                            <ReactSelect
                                                options={HISTORY_STATUS_OPTIONS}
                                                value={historyStatusFilter}
                                                onChange={(value: string) => setHistoryStatusFilter(isHistoryStatusFilter(value) ? value : 'all')}
                                                placeholder="كل الحالات"
                                                className="text-right"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 text-right">من تاريخ</label>
                                            <MyDatePicker
                                                value={fromDateFilter}
                                                onChange={setFromDateFilter}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 text-right">إلى تاريخ</label>
                                            <MyDatePicker
                                                value={toDateFilter}
                                                onChange={setToDateFilter}
                                            />
                                        </div>
                                    </div>
                                    {hasActiveFilters && (
                                        <div className="mt-4 flex justify-start">
                                            <Button onClick={resetFilters} variant="ghost" className="text-red-600 hover:text-red-700">
                                                <RotateCcw className="ml-1 h-4 w-4" />
                                                إعادة تعيين الفلاتر
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <TabsContent value="current" className="mt-0">
                                <CustomDataTable
                                    data={filteredCurrentHospitals}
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

                <HospitalFormDialog
                    open={isFormOpen}
                    onClose={() => {
                        setIsFormOpen(false);
                        setEditingHospital(null);
                    }}
                    onSuccess={handleRefresh}
                    defaultDepartment={defaultDepartment}
                    subDepartments={defaultSubDepartments}
                    hospital={editingHospital}
                />

                <BulkConfirmDialog
                    open={bulkDeleteOpen}
                    onOpenChange={setBulkDeleteOpen}
                    title="تأكيد حذف السجلات المحددة"
                    description={`سيتم حذف ${toArabicNumerals(bulkSelection.selectedCount)} سجل مستشفى نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
                    confirmLabel="حذف المحدد"
                    destructive
                    processing={isBulkDeleting}
                    onConfirm={handleBulkDelete}
                />

                <Dialog open={viewingDiagnosis !== null} onOpenChange={(open) => !open && setViewingDiagnosis(null)}>
                    <DialogContent dir="rtl" className="max-w-md rounded-2xl border-none p-8 dark:bg-slate-900">
                        <DialogHeader className="text-right text-slate-900 dark:text-white">
                            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                                <FileText className="w-5 h-5 text-blue-600" />
                                تفاصيل التشخيص / الحالة
                            </DialogTitle>
                            <DialogDescription className="text-slate-500 font-bold mt-2">
                                للفرد: {viewingDiagnosis?.rank} / {viewingDiagnosis?.personnel_name}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                            <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-200 text-right whitespace-pre-wrap">
                                {viewingDiagnosis?.diagnosis || 'لا يوجد تشخيص مسجل'}
                            </p>
                        </div>
                        <DialogFooter className="mt-6">
                            <Button
                                onClick={() => setViewingDiagnosis(null)}
                                className="w-full h-11 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 rounded-xl font-bold"
                            >
                                إغلاق
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                    <AlertDialogContent dir="rtl" className="max-w-md rounded-2xl border-none p-8 dark:bg-slate-900">
                        <AlertDialogHeader className="text-right text-slate-900 dark:text-white">
                            <AlertDialogTitle className="flex items-center gap-2">
                                <Trash2 className="w-5 h-5 text-red-500" />
                                تأكيد حذف السجل
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-500">
                                سيتم حذف سجل المستشفى الخاص بالفرد{' '}
                                <span className="font-bold text-slate-700 dark:text-slate-200">
                                    {deleteTarget?.personnel_name}
                                </span>
                                . لا يمكن التراجع عن هذا الإجراء.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="mt-6 flex flex-row-reverse gap-3">
                            <AlertDialogAction
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
                            >
                                {isDeleting ? 'جاري الحذف...' : 'حذف السجل'}
                            </AlertDialogAction>
                            <AlertDialogCancel className="rounded-xl border-slate-200">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}
