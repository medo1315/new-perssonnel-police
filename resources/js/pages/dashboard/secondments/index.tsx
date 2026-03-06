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
        description: 'الإعارة لوزارة الخارجية ومأموريات قوات حفظ السلام',
        icon: <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    },
];

interface SecondmentTabProps {
    ledgerId: string;
    label: string;
    description: string;
    icon: React.ReactNode;
}

function SecondmentTab({ ledgerId, label, description, icon }: SecondmentTabProps) {
    const { can } = usePermissions();
    const canAdd = can('add-ledger-entries');
    const tableRef = useRef<any>(null);
    const [searchQuery, setSearchQuery] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });
    const [ledger, setLedger] = useState<LedgerDefinition | null>(null);
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const searchRef = useRef((() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    })());

    useEffect(() => {
        searchRef.current = searchQuery;
    }, [searchQuery]);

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
    };

    const handleRefresh = () => {
        const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
        if (api) {
            api.ajax.reload(null, false);
        }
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
                title: 'تاريخ القيام',
                data: ledgerId === 'foreign-ministry-secondment-ledger' ? 'secondmentStartDate' : 'departureDate',
                className: 'text-center min-w-[120px]',
                searchable: false,
                render: (data: any) => (data ? formatDateArabic(data) : '-'),
            },
            {
                title: 'تاريخ العودة',
                data: ledgerId === 'foreign-ministry-secondment-ledger' ? 'secondmentEndDate' : 'returnDate',
                className: 'text-center min-w-[120px]',
                searchable: false,
                render: (data: any) => (data ? formatDateArabic(data) : '-'),
            },
            {
                title: 'ملاحظات',
                data: 'notes',
                className: 'text-center min-w-[160px]',
                searchable: false,
                render: (data: any) => data || '-',
            },
        ],
        []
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
                    <div className="overflow-x-auto">
                        <CustomDataTable
                            ref={tableRef}
                            ajax={{
                                url: `/api/ledgers/${ledgerId}/entries`,
                                data: (data: any) => {
                                    data.search = { value: searchRef.current, regex: false };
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
                    </div>
                </CardContent>
            </Card>

            {ledger && (
                <LedgerRegisterDialog
                    open={registerDialogOpen}
                    ledger={ledger}
                    entry={null}
                    entryIndex={null}
                    onClose={handleCloseDialog}
                    onRefresh={handleRefresh}
                />
            )}
        </div>
    );
}

export default function SecondmentsIndex() {
    const { can } = usePermissions();
    const [statistics, setStatistics] = useState<PersonnelStatistics | null>(null);
    const [activeTab, setActiveTab] = useRemember(LEDGERS[0].id, 'secondments-active-tab');

    useEffect(() => {
        axios.get('/api/dashboard/statistics')
            .then(res => setStatistics(res.data))
            .catch(err => console.error('Failed to fetch statistics', err));
    }, []);

    // قراءة التاب من الـ URL عند تحميل الصفحة
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tabFromUrl = params.get('tab');
        if (tabFromUrl && LEDGERS.find(l => l.id === tabFromUrl)) {
            setActiveTab(tabFromUrl);
        }
    }, []);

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

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-3 h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
                        {LEDGERS.map((tab) => (
                            <TabsTrigger
                                key={tab.id}
                                value={tab.id}
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                            >
                                {tab.id === 'internal-delegation-ledger' && statistics && (
                                    <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                        {toArabicNumerals(statistics.internal_secondment)}
                                    </Badge>
                                )}
                                {tab.id === 'external-delegation-ledger' && statistics && (
                                    <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                        {toArabicNumerals(statistics.external_secondment)}
                                    </Badge>
                                )}
                                {tab.id === 'foreign-ministry-secondment-ledger' && statistics && (
                                    <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                        {toArabicNumerals(statistics.foreign_secondment)}
                                    </Badge>
                                )}
                                {tab.icon}
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>


                    {LEDGERS.map((tab) => (
                        <TabsContent key={tab.id} value={tab.id} className="space-y-6">
                            <SecondmentTab
                                ledgerId={tab.id}
                                label={tab.label}
                                description={tab.description}
                                icon={tab.icon}
                            />
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
