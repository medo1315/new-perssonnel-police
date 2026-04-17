import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { router, useRemember } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { Building2, Shuffle } from 'lucide-react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { LedgerRegisterDialog } from '../ledgers/components/LedgerRegisterDialog';
import axios from 'axios';
import { Plus } from 'lucide-react';
import type { LedgerDefinition, PersonnelStatistics } from '@/types';
import { Badge } from '@/components/ui/badge';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Pencil, Trash2, MessageSquare, FileText } from 'lucide-react';

const LEDGERS = [
    {
        id: 'internal-delegation-ledger',
        label: 'الندب الداخلي',
        description: 'الأفراد المنتدبين داخل قطاعات الداخلية',
        icon: <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
    },
    {
        id: 'external-delegation-ledger',
        label: 'الندب الخارجي',
        description: 'الأفراد المنتدبين للجهات الخارجية والبعثات الدولية',
        icon: <Shuffle className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
    },
    {
        id: 'foreign-ministry-secondment-ledger',
        label: 'ندب وزارة الخارجية',
        description: 'ندب وزارة الخارجية ',
        icon: <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    },
];

interface SecondmentTabProps {
    ledgerId: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    countMode: 'active' | 'all';
    onStatsRefresh: () => void;
}

function SecondmentTab({ ledgerId, label, description, icon, countMode, onStatsRefresh }: SecondmentTabProps) {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const tableRef = useRef<any>(null);
    const [searchQuery, setSearchQuery] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });
    const [ledger, setLedger] = useState<LedgerDefinition | null>(null);
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<any | null>(null);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');

    const searchRef = useRef((() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    })());

    const countModeRef = useRef(countMode);

    useEffect(() => {
        searchRef.current = searchQuery;
    }, [searchQuery]);

    useEffect(() => {
        countModeRef.current = countMode;
        const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
        if (api) {
            api.ajax.reload(null, false);
        }
    }, [countMode]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api) {
                api.ajax.reload(null, false);
            }
        }, 400);

        return () => window.clearTimeout(timeoutId);
    }, [searchQuery]);

    useEffect(() => {
        axios.get(`/api/ledgers/${ledgerId}/definition`)
            .then(res => {
                if (res.data.success) {
                    setLedger(res.data.ledger);
                }
            })
            .catch(err => console.error('Failed to fetch ledger definition', err));
    }, [ledgerId]);

    const handleOpenNewEntry = () => {
        setRegisterDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setRegisterDialogOpen(false);
        setEditingEntry(null);
        setEditingIndex(null);
        handleRefresh();
    };

    const handleDelete = () => {
        if (!selectedEntryId || !ledgerId) return;

        axios.delete(`/api/ledgers/${ledgerId}/entries/${selectedEntryId}`)
            .then(res => {
                if (res.data.success) {
                    toast.success(res.data.message || 'تم حذف القيد بنجاح');
                    handleRefresh();
                } else {
                    toast.error(res.data.message || 'فشل حذف القيد');
                }
                setDeleteDialogOpen(false);
                setSelectedEntryId(null);
            })
            .catch(err => {
                toast.error('حدث خطأ أثناء حذف القيد');
                setDeleteDialogOpen(false);
            });
    };

    const handleRefresh = () => {
        const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
        if (api) {
            api.ajax.reload(null, false);
        }
        onStatsRefresh();
    };

    const columns = useMemo(
        () => [
            {
                title: 'الاسم',
                data: 'fullName',
                className: 'text-right font-semibold min-w-[200px]',
                searchable: false,
                render: (_data: any, _type: any, row: any) => `
                <div class="flex flex-col text-right">
                    <span class="font-bold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100 cursor-pointer transition-colors" data-person-id="${row.personId || row.person_id || ''}" data-action="view-name">
                    ${row.fullName || '-'}
                    </span>
                    <span class="text-xs text-slate-500 dark:text-slate-400">${row.workUnit || '-'}</span>
                </div>
                `,
            },
            {
                title: 'الدرجة',
                data: 'rank',
                className: 'text-center min-w-[120px]',
                searchable: false,
                render: (data: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${data || '-'}</span>`,
            },
            {
                title: 'رقم القرار',
                data: 'decisionNumber',
                className: 'text-center min-w-[120px]',
                searchable: false,
                render: (data: any) => (data ? toArabicNumerals(data) : '-'),
            },
            {
                title: 'تاريخ القرار',
                data: 'decisionDate',
                className: 'text-center min-w-[120px]',
                searchable: false,
                render: (data: any) => (data ? formatDateArabic(data) : '-'),
            },
            {
                title: 'من',
                data: ledgerId === 'foreign-ministry-secondment-ledger' ? 'secondmentStartDate' : 'delegationFrom',
                className: 'text-center min-w-[110px]',
                searchable: false,
                render: (data: any) => (data ? formatDateArabic(data) : '-'),
            },
            {
                title: 'إلى',
                data: ledgerId === 'foreign-ministry-secondment-ledger' ? 'secondmentEndDate' : 'delegationTo',
                className: 'text-center min-w-[110px]',
                searchable: false,
                render: (data: any) => (data ? formatDateArabic(data) : '-'),
            },
            {
                title: 'الجهة المنتدب إليها',
                data: 'delegatedUnit',
                className: 'text-center min-w-[180px]',
                searchable: false,
                render: (data: any) => data || '-',
            },
            {
                title: 'ملاحظات',
                data: 'notes',
                className: 'text-center min-w-[80px]',
                searchable: false,
                render: (data: any) => {
                    if (!data) return '-';
                    return `
                    <button class="view-notes-btn p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-600 transition-colors" data-notes="${encodeURIComponent(data)}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-message-square"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    </button>
                    `;
                }
            },
            {
                title: 'الإجراءات',
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center whitespace-nowrap min-w-[150px]',
                render: (_data: any, _type: any, row: any) => `
                <div class="flex items-center justify-center gap-2">
                    <button class="ledger-entry-edit p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all" data-entry-id="${row.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                    <button class="ledger-entry-delete p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all" data-entry-id="${row.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                </div>
                `
            }
        ],
        [ledgerId]
    );


    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const nameSpan = target.closest('[data-action="view-name"]');

            if (nameSpan) {
                const personId = nameSpan.getAttribute('data-person-id');
                if (personId) {
                    router.visit(`/personnel/view/${personId}`);
                }
                return;
            }

            const editButton = target.closest<HTMLButtonElement>('.ledger-entry-edit');
            if (editButton && ledgerId) {
                const entryId = editButton.getAttribute('data-entry-id');
                if (entryId) {
                    toast.info('جاري تحميل البيانات...');
                    axios.get(`/api/ledgers/${ledgerId}/entries/${entryId}`)
                        .then(res => {
                            if (res.data) {
                                setEditingEntry(res.data);
                                setEditingIndex(parseInt(entryId));
                                setRegisterDialogOpen(true);
                            }
                        })
                        .catch(() => toast.error('فشل تحميل بيانات القيد'));
                }
                return;
            }

            const deleteButton = target.closest<HTMLButtonElement>('.ledger-entry-delete');
            if (deleteButton) {
                const entryId = deleteButton.getAttribute('data-entry-id');
                if (entryId) {
                    setSelectedEntryId(entryId);
                    setDeleteDialogOpen(true);
                }
                return;
            }

            const viewNotesBtn = target.closest<HTMLButtonElement>('.view-notes-btn');
            if (viewNotesBtn) {
                const notes = viewNotesBtn.getAttribute('data-notes');
                if (notes) {
                    setCurrentNotes(decodeURIComponent(notes));
                    setNotesDialogOpen(true);
                }
                return;
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <Input
                    type="text"
                    placeholder="ابحث بالاسم، الدرجة، رقم القرار أو الجهة..."
                    value={searchQuery}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="h-11 sm:h-11 md:h-12 text-sm sm:text-base"
                />
            </div>

            <Card className="border-0 shadow-lg bg-white dark:bg-slate-800">
                <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
                        {canAdd && (
                            <Button
                                size="sm"
                                className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-500/30 flex-row-reverse gap-2 px-4 h-9"
                                onClick={handleOpenNewEntry}
                            >
                                <Plus className="w-4 h-4" />
                                تسجيل قيد جديد
                            </Button>
                        )}
                        <div className="flex items-center gap-2 flex-row-reverse">
                            {icon}
                            <span className="text-right font-mono font-semibold">{label}</span>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <CustomDataTable
                        ref={tableRef}
                        ajax={{
                            url: `/api/ledgers/${ledgerId}/entries`,
                            data: (data: any) => {
                                data.search = { value: searchRef.current, regex: false };
                                if (countModeRef.current === 'active') {
                                    data.active_today = 'true';
                                }
                            },
                        }}
                        options={{
                            processing: true,
                            serverSide: true,
                            searching: false,
                            ordering: true,
                            scrollX: true,
                            buttons: ['excel', 'pdf', 'print'],
                            drawCallback: function () {
                                const searchTerm = searchRef.current;
                                if (!searchTerm || searchTerm.trim().length === 0) return;

                                let tbody: HTMLElement | null = null;
                                try {
                                    tbody = (this as any).api().table().body() as HTMLElement;
                                } catch (e) {
                                    try {
                                        tbody = tableRef.current?.getApi?.()?.table?.()?.body?.() as HTMLElement;
                                    } catch (e2) { }
                                }
                                if (!tbody) return;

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
                        columns={columns}
                        className="secondments-table"
                    />
                </CardContent>
            </Card>

            {
                ledger && (
                    <LedgerRegisterDialog
                        open={registerDialogOpen}
                        ledger={ledger}
                        entry={editingEntry}
                        entryIndex={editingIndex}
                        onClose={handleCloseDialog}
                        onRefresh={handleRefresh}
                    />
                )
            }

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">هل أنت متأكد من حذف هذا القيد؟</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                            سيتم حذف القيد نهائياً من دفتر {label}. هذا الإجراء لا يمكن التراجع عنه.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-3">
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">حذف</AlertDialogAction>
                        <AlertDialogCancel className="hover:bg-slate-100 dark:hover:bg-slate-700">إلغاء</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent className="max-w-2xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <FileText className="w-5 h-5" /> الملاحظات
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[150px] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right">
                            {currentNotes || 'لا توجد ملاحظات مسجلة.'}
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </div >
    );
}

export default function SecondmentsIndex() {
    const { can } = usePermissions();
    const [statistics, setStatistics] = useState<PersonnelStatistics | null>(null);
    const [activeTab, setActiveTab] = useRemember(LEDGERS[0].id, 'secondments-active-tab');
    const [countMode, setCountMode] = useState<'active' | 'all'>('active');
    const [totalCounts, setTotalCounts] = useState<Record<string, number>>({});

    const refreshCounts = () => {
        axios.get('/api/dashboard/statistics')
            .then(res => setStatistics(res.data))
            .catch(err => console.error('Failed to fetch statistics', err));

        LEDGERS.forEach(ledger => {
            axios.get(`/api/ledgers/${ledger.id}/status-counts`)
                .then(res => {
                    setTotalCounts(prev => ({
                        ...prev,
                        [ledger.id]: res.data.total || (res.data.active + res.data.archive) || 0,
                    }));
                })
                .catch(() => {});
        });
    };

    useEffect(() => {
        refreshCounts();
    }, [countMode]);

    // قراءة التاب من الـ URL عند تحميل الصفحة
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tabFromUrl = params.get('tab');
        if (tabFromUrl && LEDGERS.find(l => l.id === tabFromUrl)) {
            setActiveTab(tabFromUrl);
        }
    }, []);

    // Helper to get count based on mode
    const getCount = (ledgerId: string) => {
        if (countMode === 'all') {
            return totalCounts[ledgerId] ?? 0;
        }
        
        if (!statistics) return 0;

        const ledgerToStatMap: Record<string, keyof PersonnelStatistics> = {
            'internal-delegation-ledger': 'internal_secondment',
            'external-delegation-ledger': 'external_secondment',
            'foreign-ministry-secondment-ledger': 'foreign_secondment',
        };

        const statKey = ledgerToStatMap[ledgerId];
        return statKey ? (statistics[statKey] as number) : 0;
    };

    // الاستماع لزر Backspace وتحديث التابة من ה URL
    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'internal-delegation-ledger';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const handleTabChange = (value: string) => {
        if (value === activeTab) return;
        setActiveTab(value);
        
        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.pushState(window.history.state, '', url.toString());
    };

    if (!can('view-secondments')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <Building2 className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الندب والإعارات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الإنتداب"
                    description="متابعة جميع حالات الندب الداخلي والخارجي للأفراد مع إمكانيات البحث والتصدير"
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white">الإنتداب</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                متابعة جميع حالات الندب الداخلي والخارجي للأفراد مع إمكانيات البحث والتصدير
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <Shuffle className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Toggle: الكل / النشطين حالياً */}
                <div className="flex items-center justify-end gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">العداد:</span>
                    <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 shadow-sm">
                        <button
                            onClick={() => setCountMode('all')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                                countMode === 'all'
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                        >
                            الكل
                        </button>
                        <button
                            onClick={() => setCountMode('active')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                                countMode === 'active'
                                    ? 'bg-green-600 text-white shadow-md'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                        >
                            النشطين حالياً
                        </button>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-3 h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
                        {LEDGERS.map((tab) => {
                            const count = getCount(tab.id);
                            const colorMap: Record<string, string> = {
                                'internal-delegation-ledger': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
                                'external-delegation-ledger': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
                                'foreign-ministry-secondment-ledger': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
                            };
                            return (
                                <TabsTrigger
                                    key={tab.id}
                                    value={tab.id}
                                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                                >
                                    <Badge variant="secondary" className={`px-1.5 h-5 min-w-[20px] justify-center ${colorMap[tab.id] || ''}`}>
                                        {toArabicNumerals(count)}
                                    </Badge>
                                    {tab.icon}
                                    {tab.label}
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>


                    {LEDGERS.map((tab) => (
                        <TabsContent key={tab.id} value={tab.id} className="space-y-6">
                            <SecondmentTab
                                ledgerId={tab.id}
                                label={tab.label}
                                description={tab.description}
                                icon={tab.icon}
                                countMode={countMode}
                                onStatsRefresh={refreshCounts}
                            />
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
