import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Calendar, Users, Clock, AlertCircle, FileText, Filter, Pencil, Trash2, X, ArrowRight, BookOpen } from 'lucide-react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { AddVacationDialog } from './AddVacationDialog';
import { EditVacationDialog } from './EditVacationDialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { usePermissions } from '@/hooks/usePermissions';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { toast } from 'sonner';
import axios from 'axios';

interface VacationEntry {
    id: number;
    person_id: number | null;
    name: string;
    rank: string;
    sub_department: string;
    type: string;
    type_key: string;
    fromDate: string | null;
    toDate: string | null;
    duration: number;
    notes: string;
    reminder?: {
        id: number;
        remind_at: string;
        frequency: string;
        is_active: boolean;
    } | null;
}

interface Props {
    counts: {
        annual: number;
        sick: number;
        emergency: number;
        special: number;
        omrah: number;
    };
    activeEntries: VacationEntry[];
    fromDate: string;
    toDate: string;
    ledgerNames: {
        annual: string;
        sick: string;
        emergency: string;
        special: string;
        omrah: string;
    };
    ledgerNotes?: {
        annual?: string;
        sick?: string;
        emergency?: string;
        special?: string;
        omrah?: string;
    };
}

type VacationStatCard = {
    title: string;
    icon: typeof Calendar;
    color: string;
    shadow: string;
    count: number;
    typeKey: string;
    note?: string;
};

export default function VacationsIndex({ counts, activeEntries, fromDate, toDate, ledgerNames, ledgerNotes }: Props) {
    const { can } = usePermissions();

    if (!can('view-vacations')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <Calendar className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الأجازات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    const columns = [
        {
            title: 'م',
            data: null,
            className: 'text-center font-bold w-12',
            render: (_data: any, _type: any, _row: any, meta: any) => toArabicNumerals(meta.row + 1),
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'min-w-[140px]',
            render: (data: any, _type: any, row: any) => `
                <div class="flex flex-col text-right cursor-pointer group" data-action="view-name" data-person-id="${row.person_id}">
                    <span class="font-bold text-blue-700 hover:text-blue-900 transition-colors">${data}</span>
                    <span class="text-xs text-slate-500 font-bold">${row.rank}</span>
                </div>
            `,
        },
        {
            title: 'جهة العمل',
            data: 'sub_department',
            className: 'text-center min-w-[120px]',
            render: (data: any) => `<span class="text-slate-800 dark:text-white font-bold text-sm">${data || '-'}</span>`,
        },
        {
            title: 'نوع الأجازة',
            data: 'type',
            className: 'text-center min-w-[100px]',
            render: (data: any, _type: any, row: any) => `
                <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-sm dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800 cursor-pointer hover:bg-blue-100 transition-colors group" data-action="view-ledger" data-type-key="${row.type_key}" data-person-name="${row.name}">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-600 ml-2"></span>
                    ${data}
                </span>
            `,
        },
        {
            title: 'من',
            data: 'fromDate',
            className: 'text-center font-bold text-slate-700 dark:text-slate-200',
            render: (data: any) => formatDateArabic(data),
        },
        {
            title: 'إلى',
            data: 'toDate',
            className: 'text-center font-bold text-slate-700 dark:text-slate-200',
            render: (data: any) => formatDateArabic(data),
        },
        {
            title: 'المدة (يوم)',
            data: 'duration',
            className: 'text-center',
            render: (data: any) => `
                <span class="font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                    ${toArabicNumerals(data)} يوم
                </span>
            `,
        },
        {
            title: 'ملاحظات',
            data: 'notes',
            className: 'text-right min-w-[100px]',
            render: (data: any) => `<span class="text-sm font-medium text-slate-600 dark:text-slate-400">${data || '-'}</span>`,
        },
        ...((can('edit-vacations') || can('delete-vacations')) ? [{
            title: 'إجراءات',
            data: null,
            className: 'text-center w-24',
            orderable: false,
            searchable: false,
            render: (_data: any, _type: any, row: any) => `
                <div class="flex items-center justify-center gap-1">
                    ${can('edit-vacations') ? `<button data-action="edit-vacation" data-vacation-id="${row.id}" class="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors" title="تعديل">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>` : ''}
                    ${can('delete-vacations') ? `<button data-action="delete-vacation" data-vacation-id="${row.id}" class="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="حذف">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>` : ''}
                </div>
            `,
        }] : []),
    ];

    const ledgerMapping: Record<string, string> = {
        'annual': 'annual-leave-ledger',
        'sick': 'sick-leave-ledger',
        'emergency': 'emergency-leave-ledger',
        'special': 'special-leave-ledger',
        'omrah': 'hajj-umrah-ledger',
    };

    const statCards: VacationStatCard[] = [
        { title: ledgerNames.annual, count: counts.annual, icon: Calendar, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20', typeKey: 'annual', note: ledgerNotes?.annual },
        { title: ledgerNames.emergency, count: counts.emergency, icon: Clock, color: 'from-orange-500 to-orange-600', shadow: 'shadow-orange-500/20', typeKey: 'emergency', note: ledgerNotes?.emergency },
        { title: ledgerNames.sick, count: counts.sick, icon: AlertCircle, color: 'from-red-500 to-red-600', shadow: 'shadow-red-500/20', typeKey: 'sick', note: ledgerNotes?.sick },
        { title: ledgerNames.special, count: counts.special, icon: FileText, color: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/20', typeKey: 'special', note: ledgerNotes?.special },
        { title: ledgerNames.omrah, count: counts.omrah, icon: BookOpen, color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/20', typeKey: 'omrah', note: ledgerNotes?.omrah },
    ];

    const [search, setSearch] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });
    const [activeType, setActiveType] = useState<string | null>(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('type');
    });
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingVacation, setEditingVacation] = useState<VacationEntry | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<VacationEntry | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const searchRef = useRef<string>(search);

    const handleClearSearch = () => {
        setSearch('');
        searchRef.current = '';
        // Remove search param from URL
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.history.replaceState({}, '', url);
    };

    // Keep searchRef in sync
    useEffect(() => {
        searchRef.current = search;
    }, [search]);

    const handleDelete = async (vacation: VacationEntry) => {
        setIsDeleting(true);
        try {
            const response = await axios.delete(route('vacations.destroy', { id: vacation.id }));
            if (response.data.success) {
                toast.success(response.data.message);
                router.reload();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء الحذف');
        } finally {
            setIsDeleting(false);
            setDeleteTarget(null);
        }
    };

    // Use a ref to always have the latest data in the persistent click listener
    const entriesRef = useRef(activeEntries);
    useEffect(() => {
        entriesRef.current = activeEntries;
    }, [activeEntries]);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const nameEl = target.closest('[data-action="view-name"]');

            if (nameEl) {
                const personId = nameEl.getAttribute('data-person-id');
                if (personId && personId !== 'null') {
                    router.visit(route('personnel.view', { id: personId }));
                }
            }

            const ledgerEl = target.closest('[data-action="view-ledger"]');
            if (ledgerEl) {
                const typeKey = ledgerEl.getAttribute('data-type-key');
                const personName = ledgerEl.getAttribute('data-person-name');
                if (typeKey && ledgerMapping[typeKey]) {
                    const params: any = { id: ledgerMapping[typeKey] };
                    if (personName) params.search = personName;
                    router.visit(route('ledgers.view', params));
                }
            }

            const editEl = target.closest('[data-action="edit-vacation"]');
            if (editEl) {
                const vacId = Number(editEl.getAttribute('data-vacation-id'));
                const vac = entriesRef.current.find(v => v.id == vacId);
                if (vac) {
                    setEditingVacation(vac);
                    setIsEditDialogOpen(true);
                }
            }

            const deleteEl = target.closest('[data-action="delete-vacation"]');
            if (deleteEl) {
                const vacId = Number(deleteEl.getAttribute('data-vacation-id'));
                const vac = entriesRef.current.find(v => v.id == vacId);
                if (vac) {
                    setDeleteTarget(vac);
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []); // Listener attached once, uses Ref for dynamic data

    const updateFilter = (newFrom: string | null, newTo: string | null) => {
        if (newFrom && newTo && new Date(newTo) < new Date(newFrom)) {
            toast.error('تاريخ النهاية لا يمكن أن يكون قبل تاريخ البداية');
            return;
        }
        const params: any = {};
        // Use empty string to explicitly mean "Clear/All"
        params.from_date = newFrom || '';
        params.to_date = newTo || '';

        router.get(route('vacations.index'), params, { preserveState: true });
    };

    const handleCardClick = (card: VacationStatCard) => {
        const typeLabel = card.title;
        if (activeType === typeLabel) {
            setActiveType(null); // Toggle off if clicking the same card
        } else {
            setActiveType(typeLabel);
        }
    };

    const filteredEntries = activeType
        ? activeEntries.filter(entry => entry.type === activeType)
        : activeEntries;

    return (
        <DashboardLayout>
            <Head title="الأجازات الحالة" />
            <div className="flex flex-col gap-8 p-6" dir="rtl">
                <PageGradientHeader
                    title="متابعة الأجازات"
                    description="يتم عرض الأفراد في أجازة بناءً على الفترة الزمنية المختارة."
                    pageInfo={{
                        title: 'متابعة الأجازات',
                        description: 'هذه الصفحة تعرض قائمة الأفراد المتواجدين في أجازة خلال فترة زمنية معينة. يمكنك إضافة أجازات جديدة أو تعديل السجلات القائمة ومتابعة الأنواع المختلفة من الأجازات.',
                        sections: [
                            {
                                title: 'أنواع الأجازات',
                                icon: '📅',
                                items: [
                                    'أجازة سنوية: الأجازة السنوية المستحقة للفرد.',
                                    'أجازة مرضية: أجازة لأسباب صحية بموافقة طبية.',
                                    'أجازة طارئة: لحالات الطوارئ والظروف الاستثنائية.',
                                    'أجازة خاصة: لأغراض خاصة محددة.',
                                    'عمرة/حج: للأداء الشعائر الدينية.',
                                ]
                            },
                            {
                                title: 'الإجراءات المتاحة',
                                icon: '⚙️',
                                items: [
                                    'انقر على بطاقة نوع الأجازة لتصفية الجدول وعرض أفراد هذا النوع فقط.',
                                    'زر "إضافة أجازة جديدة" لتسجيل أجازة لأي فرد.',
                                    'يمكن تعديل أو حذف أي سجل أجازة من الجدول (بالصلاحيات المناسبة).',
                                    'انقر على نوع الأجازة في الجدول للانتقال لدفتر تلك الأجازة مع بحث مسبق.',
                                ]
                            },
                            {
                                title: 'تصفية حسب التاريخ',
                                icon: '🗓️',
                                items: [
                                    'استخدم حقلي "من" و"إلى" في أعلى الجدول للبحث في فترة زمنية محددة.',
                                    'بدون تحديد تاريخ تظهر الأجازات الجارية الآن.',
                                ]
                            },
                        ],
                        tips: [
                            'انقر على اسم الفرد في الجدول للانتقال مباشرة لملفه الشخصي.',
                            'الأرقام في بطاقات الإحصاء تتغير تلقائياً حسب الفترة الزمنية المحددة.',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white font-bold leading-tight">متابعة الأجازات</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2 font-medium">يتم عرض الأفراد في أجازة بناءً على الفترة الزمنية المختارة.</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center min-w-[140px] h-24 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner px-6">
                            <span className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">إجمالي الحالات</span>
                            <span className="text-3xl font-black text-white">{toArabicNumerals(activeEntries.length)} فرد</span>
                        </div>
                    </div>
                </PageGradientHeader>



                {/* Stat Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 lg:grid-cols-5 gap-6">
                    {statCards.map((stat, index) => {
                        const isActive = activeType === stat.title;
                        return (
                            <Card
                                key={index}
                                onClick={() => handleCardClick(stat)}
                                className={`overflow-hidden border-2 transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-xl ${isActive
                                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                                    : 'border-transparent'
                                    }`}
                            >
                                <div className={`h-1.5 w-full bg-gradient-to-r ${stat.color}`} />
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.color} ${stat.shadow} text-white`}>
                                            <stat.icon size={24} />
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-md font-medium text-slate-500 dark:text-slate-400">{stat.title}</span>
                                            <span className="text-3xl font-black text-slate-900 dark:text-slate-100">
                                                {toArabicNumerals(stat.count)}
                                            </span>
                                        </div>
                                    </div>
                                    {stat.note && (
                                        <div className="mt-3 px-3 py-1.5 text-[10px] font-bold text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30 rounded-lg text-center leading-tight">
                                            💡 {stat.note}
                                        </div>
                                    )}
                                    <div className="mt-4 flex justify-between items-center">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 gap-1 font-bold"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.visit(route('ledgers.view', { id: ledgerMapping[stat.typeKey] }));
                                            }}
                                        >
                                            <BookOpen size={14} />
                                            فتح السجل
                                        </Button>

                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>



                {/* Main Table Area */}
                <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                                <Users size={20} />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-right">
                                    كشف الأفراد في أجازات {activeType || 'حالية'}
                                </CardTitle>
                                <CardDescription className="text-right">
                                    {activeType
                                        ? `عرض جميع الأفراد الحاصلين على ${activeType}`
                                        : 'قائمة بجميع الأفراد المتواجدين في أجازة'
                                    }
                                </CardDescription>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {activeType && (
                                <button
                                    onClick={() => setActiveType(null)}
                                    className="text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1 rounded-lg transition-colors border border-blue-100 whitespace-nowrap"
                                >
                                    عرض الكل ×
                                </button>
                            )}
                            {/* Date Range Filters - Level with Title */}
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-[200px]">
                                    <span className="text-xs font-bold text-slate-500 px-2 whitespace-nowrap">من</span>
                                    <MyDatePicker
                                        value={fromDate || ''}
                                        onChange={(date) => updateFilter(date, toDate)}
                                    />
                                </div>
                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-[200px]">
                                    <span className="text-xs font-bold text-slate-500 px-2 whitespace-nowrap">إلى</span>
                                    <MyDatePicker
                                        value={toDate || ''}
                                        onChange={(date) => updateFilter(fromDate, date)}
                                    />
                                </div>
                                {(fromDate || toDate) && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => updateFilter(null, null)}
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-1 h-10 px-3 rounded-xl border border-red-100 shadow-sm"
                                    >
                                        <Filter size={14} />
                                        إلغاء التاريخ
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-6">
                        <div className="flex gap-4 mb-6">
                            <div className="relative flex-1">
                                <Input
                                    type="text"
                                    placeholder="ابحث بالاسم، الدرجة، أو نوع الأجازة..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-12 text-lg shadow-sm w-full text-right pr-4 pl-12"
                                />
                                {search && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleClearSearch}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 h-8 px-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                    >
                                        <X className="w-4 h-4 ml-1" />
                                        إلغاء الفلتر
                                    </Button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {(can('add-vacations') || can('add-ledger-entries')) && (
                                    <Button
                                        onClick={() => setIsAddDialogOpen(true)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white gap-2 h-12 px-6 rounded-xl shadow-lg shadow-blue-500/20 whitespace-nowrap"
                                    >
                                        <Plus size={20} />
                                        إضافة أجازة جديدة
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                    className="gap-2 h-12 px-6 rounded-xl border-slate-200 dark:border-slate-700 shadow-sm"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                    رجوع
                                </Button>
                            </div>
                        </div>
                        <CustomDataTable
                            columns={columns}
                            data={filteredEntries}
                            search={search}
                            options={{
                                processing: true,
                                order: [],
                                dom: 'Brtip',
                                buttons: [
                                    'pdf'
                                ],
                                createdRow: (row: HTMLTableRowElement, data: any) => {
                                    const urlParams = new URLSearchParams(window.location.search);
                                    const highlightPersonId = urlParams.get('highlight_person_id');
                                    if (highlightPersonId && String(data.person_id) === String(highlightPersonId)) {
                                        row.classList.add('bg-blue-50/80', 'dark:bg-blue-900/30', 'ring-2', 'ring-blue-500', 'ring-inset');
                                        setTimeout(() => {
                                            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        }, 500);
                                    }
                                },
                                drawCallback: function () {
                                    const searchTerm = searchRef.current;
                                    const wrapper = (this as any).api?.().table?.().container?.();
                                    const tbody = wrapper
                                        ? (wrapper as HTMLElement).querySelector('tbody')
                                        : document.querySelector('.dataTables_wrapper tbody');
                                    if (!tbody) return;

                                    // Remove old highlights first (prevents stacking marks on each keystroke)
                                    tbody.querySelectorAll('span[data-hl="1"]').forEach((span: Element) => {
                                        const parent = span.parentNode;
                                        if (parent) {
                                            const text = document.createTextNode(span.textContent || '');
                                            parent.replaceChild(text, span);
                                        }
                                    });

                                    if (!searchTerm || searchTerm.trim().length === 0) return;

                                    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                    const regex = new RegExp(`(${escaped})`, 'gi');

                                    tbody.querySelectorAll('td').forEach((td: HTMLElement) => {
                                        const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
                                        const textNodes: Text[] = [];
                                        while (walker.nextNode()) {
                                            textNodes.push(walker.currentNode as Text);
                                        }

                                        textNodes.forEach((node) => {
                                            const text = node.textContent || '';
                                            regex.lastIndex = 0;
                                            if (!regex.test(text)) return;
                                            regex.lastIndex = 0;

                                            const span = document.createElement('span');
                                            span.setAttribute('data-hl', '1');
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
            </div>

            <AddVacationDialog
                open={isAddDialogOpen}
                onClose={() => setIsAddDialogOpen(false)}
                onSuccess={() => router.reload()}
                ledgerNames={ledgerNames}
            />

            <EditVacationDialog
                open={isEditDialogOpen}
                onClose={() => { setIsEditDialogOpen(false); setEditingVacation(null); }}
                onSuccess={() => router.reload()}
                vacation={editingVacation}
                ledgerNames={ledgerNames}
            />

            <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>تأكيد حذف الأجازة</AlertDialogTitle>
                        <AlertDialogDescription>
                            هل أنت متأكد من حذف أجازة <strong>{deleteTarget?.name}</strong> ({deleteTarget?.type})؟
                            <br />لا يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex gap-3 sm:justify-start">
                        <AlertDialogAction
                            onClick={() => deleteTarget && handleDelete(deleteTarget)}
                            className="bg-red-600 hover:bg-red-700 text-white"
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'جاري الحذف...' : 'حذف'}
                        </AlertDialogAction>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DashboardLayout >
    );
}
