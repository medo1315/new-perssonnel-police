import { useRef, useState, useEffect } from 'react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Building2, Shuffle, ArrowLeft, Loader2, Search, X, Printer, Edit, Trash2, Plus } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import axios from 'axios';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { generateTableColumns } from '@/utils/ledgerFieldRenderers';
import { LedgerRegisterDialog } from '../../ledgers/components/LedgerRegisterDialog';
import { toast } from 'sonner';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const LEDGERS = [
    {
        id: 'internal-delegation-ledger',
        label: 'الندب الداخلي',
        icon: <Building2 className="w-4 h-4" />,
    },
    {
        id: 'external-delegation-ledger',
        label: 'الندب الخارجي',
        icon: <Shuffle className="w-4 h-4" />,
    },
    {
        id: 'foreign-ministry-secondment-ledger',
        label: 'ندب وزارة الخارجية',
        icon: <Building2 className="w-4 h-4" />,
    },
];

const cleanArabicText = (text: string) => {
    if (!text) return '';
    return text
        .replace(/[0-9٠-٩]/g, '') // remove numbers
        .split(/\s+/)
        .map(word => {
            let cleaned = word.replace(/^(ال|لل|ل)/, ''); // remove leading "ال", "لل", "ل"
            return cleaned
                .replace(/[أإآ]/g, 'ا')
                .replace(/ة/g, 'ه')
                .replace(/[ىي]/g, 'ي');
        })
        .join('');
};

interface SecondmentsManagementProps {
    departmentId?: string | number;
    subDepartmentId?: string | number;
    rankId?: string | number;
    governorateId?: string | number;
    search?: string;
    initialFilter?: string | null;
    showTabs?: boolean;
    countMode?: 'active' | 'all';
}

export function SecondmentsManagement({
    departmentId,
    subDepartmentId,
    rankId,
    governorateId,
    search: initialSearch,
    initialFilter,
    showTabs = true,
    countMode = 'all'
}: SecondmentsManagementProps) {
    const [activeTab, setActiveTab] = useState(() => {
        if (initialFilter) {
            const cleanedFilter = cleanArabicText(initialFilter);
            const found = LEDGERS.find(l => {
                const cleanedLabel = cleanArabicText(l.label);
                return cleanedFilter.includes(cleanedLabel) || cleanedLabel.includes(cleanedFilter);
            });
            if (found) return found.id;
        }
        return 'internal-delegation-ledger';
    });
    const [search, setSearch] = useState(initialSearch || '');
    const [ledgerRegisterOpen, setLedgerRegisterOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<any>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [entryToDelete, setEntryToDelete] = useState<any>(null);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const tableRef = useRef<any>(null);

    useEffect(() => {
        if (initialFilter) {
            const cleanedFilter = cleanArabicText(initialFilter);
            const found = LEDGERS.find(l => {
                const cleanedLabel = cleanArabicText(l.label);
                return cleanedFilter.includes(cleanedLabel) || cleanedLabel.includes(cleanedFilter);
            });
            if (found) {
                setActiveTab(found.id);
            }
        }
    }, [initialFilter]);

    const [ledgerDefinition, setLedgerDefinition] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const [tabCounts, setTabCounts] = useState<Record<string, number>>({});
    const [loadingCounts, setLoadingCounts] = useState(false);

    const fetchTabCounts = () => {
        setLoadingCounts(true);
        axios.get('/api/ledgers/multiple-counts', {
            params: {
                ledger_ids: LEDGERS.map(l => l.id),
                active_today: 'true',
                department_id: departmentId,
                sub_department_id: subDepartmentId,
                rank_id: rankId,
                governorate_id: governorateId
            }
        })
            .then(res => {
                if (res.data.success) {
                    setTabCounts(res.data.counts);
                }
            })
            .catch(err => console.error('Failed to fetch tab counts', err))
            .finally(() => setLoadingCounts(false));
    };

    useEffect(() => {
        setLoading(true);
        axios.get(`/api/ledgers/${activeTab}/definition`)
            .then(res => {
                if (res.data.success) {
                    setLedgerDefinition(res.data.ledger);
                }
            })
            .catch(err => console.error('Failed to fetch ledger definition', err))
            .finally(() => setLoading(false));

        fetchTabCounts();
    }, [activeTab, departmentId, subDepartmentId, rankId, governorateId]);

    const handleSecondmentPrint = async () => {
        const activeLedgerLabel = LEDGERS.find(l => l.id === activeTab)?.label || 'الانتداب';
        const typeTitle = `كشف ${activeLedgerLabel}`;

        try {
            const api = tableRef.current?.getApi();
            if (!api) {
                toast.error('لم يتم تحميل البيانات بعد.');
                return;
            }

            const dtParams = api.ajax.params() || {};
            const printParams = { ...dtParams, length: -1, start: 0 };

            const buildQueryString = (params: any, prefix = ''): string => {
                const query: string[] = [];
                for (const key in params) {
                    if (Object.prototype.hasOwnProperty.call(params, key)) {
                        const k = prefix ? `${prefix}[${key}]` : key;
                        const v = params[key];
                        if (v !== null && typeof v === 'object') {
                            query.push(buildQueryString(v, k));
                        } else {
                            query.push(`${encodeURIComponent(k)}=${encodeURIComponent(v === undefined ? '' : v)}`);
                        }
                    }
                }
                return query.join('&');
            };

            const queryString = buildQueryString(printParams);
            const response = await fetch(`/api/ledgers/${activeTab}/entries?${queryString}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            const json = await response.json();
            const data: any[] = json.data || [];

            if (data.length === 0) {
                toast.error('لا توجد بيانات للطباعة.');
                return;
            }

            const headers = ['م', 'الاسم', 'الدرجة', 'من (جهة العمل)', 'إلى (جهة الانتداب)', 'رقم القرار', 'تاريخ القرار', 'تاريخ انتهاء القرار', 'ملاحظات'];

            const td = (content: string, extra = '') =>
                `<td style="border:1px solid #000;padding:5px 6px;text-align:center;font-weight:bold;font-size:12px;vertical-align:middle;${extra}">${content || '-'}</td>`;

            const tableRows = data.map((p: any, index: number) => {
                const name = p.fullName || p.person_name || p.name || '-';
                const rank = p.rank || p.person_rank_title || '-';
                const workUnit = p.workUnit || p.work_unit || '-';
                const delegatedUnit = p.delegatedUnit || p.delegated_unit || p.secondmentUnit || '-';
                const decisionNumber = p.decisionNumber || p.decision_number || '-';
                const decisionDate = formatDateArabic(p.decisionDate || p.decision_date || p.delegationFrom || p.secondmentStartDate);
                const returnDate = formatDateArabic(p.returnDate || p.secondmentEndDate || p.delegationTo || p.return_date);
                const notes = p.notes || '-';

                const cells = [
                    td(toArabicNumerals(index + 1)),
                    td(name, 'text-align:center;padding-right:8px;white-space:nowrap;'),
                    td(rank),
                    td(workUnit),
                    td(delegatedUnit),
                    td(decisionNumber ? toArabicNumerals(decisionNumber) : '-'),
                    td(decisionDate),
                    td(returnDate),
                    td(notes, 'white-space:pre-wrap;text-align:center;max-width:180px;'),
                ].join('');

                return `<tr style="background:${index % 2 === 0 ? '#fff' : '#f9fafb'}">${cells}</tr>`;
            }).join('');

            const headerRow = headers.map(h => `<th style="border:1px solid #000;padding:8px;background-color:#eeeeee !important;font-weight:bold;font-size:13px;text-align:center;print-color-adjust:exact;-webkit-print-color-adjust:exact;">${h}</th>`).join('');

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            printWindow.document.write(`
                <!DOCTYPE html>
                <html dir="rtl">
                <head>
                    <meta charset="UTF-8" />
                    <title>${typeTitle}</title>
                    <style>
                        @page { size: landscape; margin: 10mm; }
                        @media print { .no-print { display: none !important; } }
                        body { font-family: 'Arial', sans-serif; padding: 10px; background: white; direction: rtl; }
                        table { width: 100%; border-collapse: collapse; border: 2px solid #000; }
                        h2 { text-align: center; margin-bottom: 16px; font-size: 20px; font-weight: 900; }
                        .no-print-btn {
                            position: fixed; top: 20px; left: 20px;
                            padding: 10px 20px; background: #ef4444; color: white;
                            border: none; border-radius: 8px; cursor: pointer; font-weight: bold; z-index: 9999;
                        }
                    </style>
                </head>
                <body>
                    <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                    <h2>${typeTitle}</h2>
                    <table>
                        <thead><tr>${headerRow}</tr></thead>
                        <tbody>${tableRows}</tbody>
                    </table>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 500);

        } catch (error) {
            console.error('Print Error:', error);
            toast.error('حدث خطأ أثناء تحضير الطباعة');
        }
    };

    return (
        <div className="space-y-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} dir="rtl" className="w-full">
                {showTabs && (
                    <TabsList className="w-full grid grid-cols-3 h-14 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-1 mb-8 shadow-sm gap-1">
                        {LEDGERS.map(ledger => (
                            <TabsTrigger
                                key={ledger.id}
                                value={ledger.id}
                                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center justify-center gap-2 h-full rounded-lg transition-all text-slate-700 dark:text-slate-300 font-bold px-4 group"
                            >
                                <span className="font-bold text-sm">{ledger.label}</span>
                                {tabCounts[ledger.id] !== undefined && (
                                    <Badge variant="secondary" className="px-3 h-8 min-w-[36px] justify-center text-base font-black font-['Cairo'] rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white transition-colors">
                                        {toArabicNumerals(tabCounts[ledger.id])}
                                    </Badge>
                                )}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                )}

                {/* شريط البحث والأزرار */}
                <div className="space-y-3 mb-8">
                    <div className="flex gap-3 items-center">
                        <div className="relative flex-1">
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <Input
                                type="text"
                                placeholder="ابحث بالاسم، الدرجة، رقم الشرطة، المحافظة..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-12 text-base pr-10 pl-10 rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-700 transition-colors shadow-sm font-bold"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-red-100 dark:bg-slate-600 dark:hover:bg-red-900/50 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 flex items-center justify-center transition-all"
                                    title="مسح البحث"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                onClick={() => setLedgerRegisterOpen(true)}
                                className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm bg-blue-600 hover:bg-blue-700 text-white font-bold"
                            >
                                <Building2 className="w-4 h-4" />
                                تسجيل جديد
                            </Button>
                            <Button
                                onClick={() => window.location.href = `/ledgers/${activeTab}`}
                                className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 font-bold"
                            >
                                <Shuffle className="w-4 h-4" />
                                عرض الدفتر
                            </Button>
                            <Button
                                onClick={() => handleSecondmentPrint()}
                                className="gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                            >
                                <Printer className="w-4 h-4" />
                                طباعة
                            </Button>
                        </div>
                    </div>
                </div>

                {LEDGERS.map(ledger => (
                    <TabsContent key={ledger.id} value={ledger.id} className="mt-0 animate-in fade-in slide-in-from-top-2 duration-300">
                        {activeTab === ledger.id && (
                            loading ? (
                                <div className="flex justify-center py-20">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : (
                                <CustomDataTable
                                    key={`${ledger.id}-${departmentId}-${subDepartmentId}-${rankId}-${governorateId}-${search}`}
                                    ref={tableRef}
                                    columns={(() => {
                                        const cols = generateTableColumns(ledgerDefinition, search, true);
                                        const requestedOrder = [
                                            { key: 'serialNumber', title: 'م' },
                                            { key: 'fullName', title: 'الاسم' },
                                            { key: 'rank', title: 'الدرجة' },
                                            { key: 'workUnit', title: 'من (جهة العمل)' },
                                            { key: 'delegatedUnit', title: 'إلى (جهة الانتداب)' },
                                            { key: 'decisionNumber', title: 'رقم القرار' },
                                            { key: 'decisionDate', title: 'تاريخ القرار' },
                                            { key: 'returnDate', title: 'تاريخ انتهاء القرار', altKeys: ['secondmentEndDate', 'delegationTo'] },
                                            { key: 'notes', title: 'ملاحظات' },
                                            { key: 'actions', title: 'إجراءات' }
                                        ];

                                        const reordered: any[] = [];
                                        requestedOrder.forEach(req => {
                                            let found = cols.find(c => c.data === req.key || (req.key === 'actions' && c.title === 'إجراءات'));

                                            // Fallback for date fields that might have different keys in different secondment ledgers
                                            if (!found && req.altKeys) {
                                                for (const altKey of req.altKeys) {
                                                    found = cols.find(c => c.data === altKey);
                                                    if (found) break;
                                                }
                                            }

                                            if (found) {
                                                const newCol = { ...found, title: req.title };
                                                // Specific styling for Name column
                                                if (req.key === 'fullName') {
                                                    newCol.className = 'min-w-[200px] text-right font-bold text-blue-700 dark:text-blue-400';
                                                }
                                                reordered.push(newCol);
                                            }
                                        });

                                        return reordered;
                                    })()}
                                    ajax={{
                                        url: `/api/ledgers/${ledger.id}/entries`,
                                        data: (d: any) => {
                                            if (departmentId) d.department_id = departmentId;
                                            if (subDepartmentId) d.sub_department_id = subDepartmentId;
                                            if (rankId) d.rank_id = rankId;
                                            if (governorateId) d.governorate_id = governorateId;
                                            if (search) d.search = { value: search, regex: false };
                                            if (countMode === 'active') {
                                                d.active_today = 'true';
                                                d.status = 'active';
                                            }
                                            return d;
                                        }
                                    } as any}
                                    onInit={() => {
                                        const api = tableRef.current?.getApi();
                                        const tbody = api?.table().body();
                                        if (tbody) {
                                            tbody.addEventListener('click', (e: MouseEvent) => {
                                                const target = e.target as HTMLElement;

                                                const editBtn = target.closest('.ledger-edit-btn');
                                                if (editBtn) {
                                                    const idx = editBtn.getAttribute('data-index');
                                                    const rowData = api.row(idx).data();
                                                    setEditingEntry(rowData);
                                                    setLedgerRegisterOpen(true);
                                                }

                                                const deleteBtn = target.closest('.ledger-delete-btn');
                                                if (deleteBtn) {
                                                    const idx = deleteBtn.getAttribute('data-index');
                                                    const rowData = api.row(idx).data();
                                                    setEntryToDelete(rowData);
                                                    setDeleteDialogOpen(true);
                                                }

                                                const notesBtn = target.closest('.view-notes-btn');
                                                if (notesBtn) {
                                                    const notes = notesBtn.getAttribute('data-notes');
                                                    if (notes) {
                                                        setCurrentNotes(decodeURIComponent(notes));
                                                        setNotesDialogOpen(true);
                                                    }
                                                }
                                            });
                                        }
                                    }}
                                    options={{
                                        processing: true,
                                        serverSide: true,
                                        scrollX: true,
                                        searching: true,
                                        ordering: true,
                                        pageLength: 25,
                                        layout: {
                                            topStart: null,
                                        },
                                        buttons: [
                                            'copy', 'excel', 'pdf', 'colvis'
                                        ]
                                    }}
                                />
                            )
                        )}
                    </TabsContent>
                ))}
            </Tabs>

            {ledgerDefinition && (
                <LedgerRegisterDialog
                    open={ledgerRegisterOpen}
                    ledger={ledgerDefinition}
                    entry={editingEntry}
                    entryIndex={editingEntry?.id || null}
                    onClose={() => {
                        setLedgerRegisterOpen(false);
                        setEditingEntry(null);
                    }}
                    onRefresh={() => {
                        tableRef.current?.getApi().ajax.reload(null, false);
                        fetchTabCounts();
                    }}
                />
            )}

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
                        <AlertDialogDescription className="text-right">
                            هل أنت متأكد من حذف هذا القيد؟ لا يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex gap-2">
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => {
                                if (entryToDelete) {
                                    axios.delete(`/api/ledgers/${activeTab}/entries/${entryToDelete.id}`)
                                        .then(() => {
                                            toast.success('تم حذف القيد بنجاح');
                                            tableRef.current?.getApi().ajax.reload(null, false);
                                            fetchTabCounts();
                                        })
                                        .catch(() => toast.error('فشل في حذف القيد'));
                                }
                            }}
                        >
                            حذف
                        </AlertDialogAction>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                <DialogContent aria-describedby={undefined} className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                    <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                        <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">الملاحظات التفصيلية</DialogTitle>
                        <DialogDescription className="text-right sr-only">
                            تفاصيل الملاحظات المسجلة لهذا القيد
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">{currentNotes || 'لا توجد ملاحظات مسجلة.'}</p>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
