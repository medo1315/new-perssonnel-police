import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Search, Eye, UserX, ShieldAlert, History } from 'lucide-react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { AddSecretMonitoringDialog } from './AddSecretMonitoringDialog';
import { EditSecretMonitoringDialog } from './EditSecretMonitoringDialog';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { usePermissions } from '@/hooks/usePermissions';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Edit, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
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

interface Entry {
    id: number;
    person_id: number | null;
    name: string;
    rank: string;
    police_number: string;
    reasons: string;
    decision_number: string;
    decision_date: string;
    desertion_date: string | null;
    notes: string;
    hireDate: string | null;
    entries_count: number;
    history: Array<{
        id: number;
        decision_number: string;
        decision_date: string;
        desertion_date: string | null;
        reasons: string;
        notes: string;
        created_at: string;
    }>;
    reminder: {
        id: number;
        remind_at: string;
        frequency: string;
        is_active: boolean;
    } | null;
}

interface Props {
    entries: Entry[];
    ledgerName: string;
    totalCount: number;
}

export default function SecretMonitoringIndex({ entries, ledgerName, totalCount }: Props) {
    const { can } = usePermissions();
    const [search, setSearch] = useState('');
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const searchRef = useRef<string>('');

    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [currentNotes, setCurrentNotes] = useState('');
    const [reasonDialogOpen, setReasonDialogOpen] = useState(false);
    const [currentReason, setCurrentReason] = useState('');

    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        searchRef.current = search;
    }, [search]);

    if (!can('view-secret-monitoring')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الملاحظة السرية</h2>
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
            render: (_data: any, _type: any, _row: any, meta: any) => toArabicNumerals(meta.row + 1),
            className: 'text-center w-12',
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'text-right min-w-[200px] whitespace-nowrap',
            render: (data: any, _type: any, row: any) => `
                <div class="cursor-pointer group text-right" data-action="view-person" data-person-id="${row.person_id}">
                    <span class="font-black text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">${data}</span>
                </div>
            `,
        },
        {
            title: 'الدرجة',
            data: 'rank',
            className: 'text-center font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap min-w-[140px]',
        },
        {
            title: 'الجهة',
            data: 'work_unit',
            className: 'text-center font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap min-w-[140px]',
        },
        {
            title: 'تاريخ القرار',
            data: 'decision_date',
            render: (data: any) => `<span class="text-sm font-medium text-blue-600 dark:text-blue-400">${data ? formatDateArabic(data) : '-'}</span>`,
            className: 'text-center whitespace-nowrap min-w-[120px]',
        },
        {
            title: 'رقم القرار',
            data: 'decision_number',
            render: (data: any) => `<span class="text-sm font-bold text-slate-700 dark:text-slate-300 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">${data ? toArabicNumerals(data) : '-'}</span>`,
            className: 'text-center whitespace-nowrap min-w-[100px]',
        },
        {
            title: 'تاريخ آخر قرار',
            data: 'desertion_date',
            render: (data: any) => {
                if (!data) return '-';
                return `<span class="text-sm font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg shadow-sm border border-transparent">${formatDateArabic(data)}</span>`;
            },
            className: 'text-center whitespace-nowrap min-w-[120px]',
        },
        {
            title: 'تاريخ انتهاء اخر قرار',
            data: 'desertion_date',
            render: (data: any) => {
                if (!data) return '-';
                const date = new Date(data);
                const expiryDate = new Date(date);
                expiryDate.setDate(expiryDate.getDate() + 90);
                
                const now = new Date();
                now.setHours(0, 0, 0, 0);
                const target = new Date(expiryDate);
                target.setHours(0, 0, 0, 0);
                const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                
                const isWarning = diffDays <= 5;
                const colorClass = isWarning 
                    ? "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 font-extrabold" 
                    : "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/10";

                return `<span class="text-sm font-bold ${colorClass} px-3 py-1 rounded-lg shadow-sm border ${isWarning ? 'border-red-200 dark:border-red-800' : 'border-blue-100 dark:border-blue-800'}">${formatDateArabic(expiryDate.toISOString().split('T')[0])}</span>`;
            },
            className: 'text-center whitespace-nowrap min-w-[160px]',
        },
        {
            title: 'أسباب الملاحظة',
            data: 'reasons',
            className: 'text-center whitespace-nowrap min-w-[100px]',
            render: (data: any) => {
                if (!data) return '-';
                return `
                    <button 
                        class="view-reason-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm"
                        data-reason="${encodeURIComponent(data)}"
                        title="عرض أسباب الملاحظة"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text">
                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
                        </svg>
                    </button>
                `;
            },
        },
        {
            title: 'ملاحظات',
            data: 'notes',
            className: 'text-center whitespace-nowrap min-w-[100px]',
            render: (data: any) => {
                if (!data) return '-';
                return `
                    <button 
                        class="view-notes-btn p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 transition-colors shadow-sm"
                        data-notes="${encodeURIComponent(data)}"
                        title="عرض الملاحظات"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text">
                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
                        </svg>
                    </button>
                `;
            },
        },
        {
            title: 'إجراءات',
            data: null,
            className: 'text-center whitespace-nowrap min-w-[140px]',
            render: (_data: any, _type: any, row: any) => {
                const count = row.entries_count || 1;
                return `
                    <div class="flex items-center justify-center gap-2">
                        <button 
                            class="view-history-group-btn relative p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors shadow-sm"
                            data-id="${row.id}"
                            title="تاريخ الملاحظة"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-history"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>
                            ${count > 1 ? `<span class="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full border border-white min-w-[16px] h-[16px] flex items-center justify-center">${toArabicNumerals(count)}</span>` : ''}
                        </button>
                        <button 
                            class="edit-entry-btn p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/30 transition-colors shadow-sm"
                            data-id="${row.id}"
                            title="تعديل أحدث سجل"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-edit"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>
                        </button>
                        <button 
                            class="delete-entry-btn p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:hover:bg-rose-900/30 transition-colors shadow-sm"
                            data-id="${row.id}"
                            title="حذف أحدث سجل"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                        </button>
                    </div>
                `;
            }
        },
    ];

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const viewEl = target.closest('[data-action="view-person"]');

            if (viewEl) {
                const personId = viewEl.getAttribute('data-person-id');
                if (personId && personId !== 'null') {
                    router.visit(route('personnel.view', { id: personId }));
                }
                return;
            }

            const viewNotesBtn = target.closest<HTMLButtonElement>('.view-notes-btn');
            if (viewNotesBtn) {
                const notes = viewNotesBtn.getAttribute('data-notes');
                if (notes) {
                    try {
                        setCurrentNotes(decodeURIComponent(notes));
                        setNotesDialogOpen(true);
                    } catch (e) { console.error('Error decoding notes data', e); }
                }
                return;
            }

            const viewReasonBtn = target.closest<HTMLButtonElement>('.view-reason-btn');
            if (viewReasonBtn) {
                const reason = viewReasonBtn.getAttribute('data-reason');
                if (reason) {
                    try {
                        setCurrentReason(decodeURIComponent(reason));
                        setReasonDialogOpen(true);
                    } catch (e) { console.error('Error decoding reason data', e); }
                }
                return;
            }

            const historyBtn = target.closest<HTMLButtonElement>('.view-history-group-btn');
            if (historyBtn) {
                const id = historyBtn.getAttribute('data-id');
                const entry = entries.find(e => e.id === Number(id));
                if (entry) {
                    setSelectedEntry(entry);
                    setIsHistoryOpen(true);
                }
                return;
            }

            const editBtn = target.closest<HTMLButtonElement>('.edit-entry-btn');
            if (editBtn) {
                const id = editBtn.getAttribute('data-id');
                const entry = entries.find(e => e.id === Number(id));
                if (entry) {
                    setSelectedEntry(entry);
                    setIsEditDialogOpen(true);
                }
                return;
            }

            const deleteBtn = target.closest<HTMLButtonElement>('.delete-entry-btn');
            if (deleteBtn) {
                const id = deleteBtn.getAttribute('data-id');
                const entry = entries.find(e => e.id === Number(id));
                if (entry) {
                    setSelectedEntry(entry);
                    setIsDeleteDialogOpen(true);
                }
                return;
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [entries]);

    return (
        <DashboardLayout>
            <Head title="الملاحظة السرية" />
            <div className="flex flex-col gap-8 p-6" dir="rtl">
                <PageGradientHeader
                    title={ledgerName}
                    description="إدارة ومتابعة الأفراد الموضوعين تحت المتابعة الأمنية والرقابة السرية"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white font-bold leading-tight">{ledgerName}</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2 font-medium">إدارة ومتابعة الأفراد الموضوعين تحت الرقابة والمتابعة الأمنية</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center min-w-[140px] h-24 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner px-6">
                            <span className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">إجمالي المدرجين</span>
                            <span className="text-3xl font-black text-white">{toArabicNumerals(totalCount)} فرد</span>
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="mb-6"></div>

                {/* Table Card */}
                <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 rounded-3xl overflow-hidden">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-blue-50/50 to-white dark:from-slate-800 dark:to-slate-800">
                        <CardTitle className="flex items-center justify-between flex-row-reverse gap-3 text-slate-800 dark:text-slate-100">
                            <div className="flex items-center gap-2 flex-row-reverse">
                                {(can('add-secret-monitoring') || can('add-ledger-entries')) && (
                                    <Button
                                        onClick={() => setIsAddDialogOpen(true)}
                                        size="sm"
                                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 flex-row-reverse gap-2 px-6 h-10 rounded-xl"
                                    >
                                        <Plus className="w-5 h-5 text-white" />
                                        <span className="font-bold">إدراج فرد جديد</span>
                                    </Button>
                                )}
                                <Button
                                    onClick={() => router.visit(route('ledgers.view', { id: 'secret-observation-ledger' }))}
                                    variant="outline"
                                    className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-6 h-10 rounded-xl flex items-center gap-2 shadow-sm transition-all font-bold whitespace-nowrap"
                                >
                                    <Eye className="w-4 h-4" />
                                    الدفتر كامل
                                </Button>
                            </div>
                            <span className="text-right font-mono font-semibold flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                {ledgerName} - {toArabicNumerals(totalCount)} فرد
                            </span>
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4 pt-6">
                        {/* شريط البحث */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 px-6 md:px-8">
                            <div className="flex gap-4 w-full">
                                <Input
                                    type="text"
                                    placeholder="ابحث بالاسم، الرقم، أو الأسباب..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-12 text-base text-right border-slate-200 focus:border-blue-500 focus:ring-blue-500 ring-offset-0 transition-all rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="p-0">
                            <CustomDataTable
                                className="display cell-bordered medical-ledger-compact"
                                columns={columns}
                                data={entries}
                                search={search}
                                options={{
                                    processing: true,
                                    order: [],
                                    dom: 'Brtip',
                                    scrollX: true,
                                    buttons: [
                                        {
                                            extend: 'pdf',
                                            text: 'تصدير PDF',
                                            className: 'bg-slate-100 hover:bg-slate-200 border-none rounded-lg font-bold'
                                        }
                                    ],
                                    drawCallback: function () {
                                        const searchTerm = searchRef.current;
                                        if (!searchTerm || searchTerm.trim().length === 0) return;

                                        let tbody: HTMLElement | null = null;
                                        try {
                                            tbody = (this as any).api().table().body() as HTMLElement;
                                        } catch (e) { }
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
                            />
                        </div>
                    </CardContent>
                </Card>

                <AddSecretMonitoringDialog
                    open={isAddDialogOpen}
                    onOpenChange={setIsAddDialogOpen}
                />

                {/* Notes View Dialog */}
                <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
                    <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                            <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-text">
                                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
                                </svg>
                                الملاحظات التفصيلية
                            </DialogTitle>
                        </DialogHeader>
                        <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                            <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">
                                {currentNotes || 'لا توجد ملاحظات مسجلة.'}
                            </p>
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button
                                variant="outline"
                                onClick={() => setNotesDialogOpen(false)}
                                className="rounded-xl px-8"
                            >
                                إغلاق
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Reason View Dialog */}
                <Dialog open={reasonDialogOpen} onOpenChange={setReasonDialogOpen}>
                    <DialogContent className="max-w-4xl bg-white dark:bg-slate-900 border-0 shadow-2xl rounded-3xl" dir="rtl">
                        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                            <DialogTitle className="text-right text-xl font-bold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-text">
                                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />
                                </svg>
                                السبب بالتفصيل
                            </DialogTitle>
                        </DialogHeader>
                        <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 min-h-[200px] max-h-[60vh] overflow-y-auto">
                            <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed whitespace-pre-wrap text-right break-words">
                                {currentReason || 'لا يوجد سبب مسجل.'}
                            </p>
                        </div>
                        <div className="flex justify-end mt-4">
                            <Button
                                variant="outline"
                                onClick={() => setReasonDialogOpen(false)}
                                className="rounded-xl px-8"
                            >
                                إغلاق
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                <EditSecretMonitoringDialog
                    open={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    entry={selectedEntry}
                />

                <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                    <DialogContent className="max-w-4xl p-0 border-none rounded-3xl shadow-2xl bg-white dark:bg-slate-900 overflow-hidden">
                        <DialogHeader className="p-8 bg-blue-600 text-white">
                            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <History className="w-6 h-6" />
                                </div>
                                <span>تاريخ الملاحظة السرية للفرد</span>
                            </DialogTitle>
                            <div className="flex justify-between items-center mt-2">
                                <div className="text-blue-100 opacity-90">
                                    {selectedEntry?.rank} / {selectedEntry?.name}
                                </div>
                                <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
                                    إجمالي السجلات: {toArabicNumerals(selectedEntry?.entries_count || 0)}
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="p-8 max-h-[60vh] overflow-y-auto" dir="rtl">
                            <div className="relative border-r-2 border-blue-100 dark:border-blue-900/30 pr-8 space-y-8">
                                {selectedEntry?.history.map((item, idx) => (
                                    <div key={item.id} className="relative">
                                        <div className="absolute -right-[41px] top-1.5 w-4 h-4 rounded-full bg-blue-500 border-4 border-white dark:border-slate-900 shadow-sm" />
                                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 transition-all hover:shadow-md">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold">
                                                        تاريخ الإدراج: {toArabicNumerals(item.created_at)}
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            if (!selectedEntry) return;
                                                            setSelectedEntry({
                                                                ...selectedEntry,
                                                                id: item.id,
                                                                reasons: item.reasons,
                                                                decision_number: item.decision_number,
                                                                decision_date: item.decision_date,
                                                                desertion_date: item.desertion_date,
                                                                notes: item.notes,
                                                                // Hide reminder when editing old records unless we fetch them
                                                                reminder: null,
                                                            });
                                                            setIsHistoryOpen(false);
                                                            setIsEditDialogOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/30 transition-all shadow-sm flex items-center gap-1 text-[10px] font-bold"
                                                    >
                                                        <Edit className="w-3 h-3" />
                                                        تعديل هذا السجل
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (!selectedEntry) return;
                                                            setSelectedEntry({
                                                                ...selectedEntry,
                                                                id: item.id,
                                                            });
                                                            setIsHistoryOpen(false);
                                                            setIsDeleteDialogOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:hover:bg-rose-900/30 transition-all shadow-sm flex items-center gap-1 text-[10px] font-bold"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                        حذف
                                                    </button>
                                                </div>
                                                <div className="text-slate-400 text-xs">
                                                    #{toArabicNumerals(selectedEntry.history.length - idx)}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-4 gap-4">
                                                <div className="space-y-1">
                                                    <span className="text-xs text-slate-500 font-medium">رقم القرار</span>
                                                    <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                        {item.decision_number ? toArabicNumerals(item.decision_number) : '-'}
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-xs text-slate-500 font-medium">تاريخ القرار</span>
                                                    <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                        {item.decision_date ? formatDateArabic(item.decision_date) : '-'}
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-xs text-slate-500 font-medium">تاريخ آخر قرار</span>
                                                    <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                        {item.desertion_date ? formatDateArabic(item.desertion_date) : '-'}
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-xs text-slate-500 font-medium">تاريخ انتهاء اخر قرار</span>
                                                    <div className={(() => {
                                                        if (!item.desertion_date) return "text-sm font-bold text-slate-700 dark:text-slate-300";
                                                        const date = new Date(item.desertion_date);
                                                        const expiryDate = new Date(date);
                                                        expiryDate.setDate(expiryDate.getDate() + 90);
                                                        
                                                        const now = new Date();
                                                        now.setHours(0, 0, 0, 0);
                                                        expiryDate.setHours(0, 0, 0, 0);
                                                        const diff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                                                        return diff <= 5 ? "text-sm font-extrabold text-red-600 animate-pulse dark:text-red-400" : "text-sm font-bold text-blue-600 dark:text-blue-400";
                                                    })()}>
                                                        {(() => {
                                                            if (!item.desertion_date) return '-';
                                                            const date = new Date(item.desertion_date);
                                                            date.setDate(date.getDate() + 90);
                                                            return formatDateArabic(date.toISOString().split('T')[0]);
                                                        })()}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                                                <span className="text-xs text-slate-500 font-medium block mb-1">أسباب الملاحظة</span>
                                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900/40 p-3 rounded-xl">
                                                    {item.reasons || 'لا يوجد أسباب مسجلة'}
                                                </p>
                                            </div>

                                            {item.notes && (
                                                <div className="mt-4">
                                                    <span className="text-xs text-slate-500 font-medium block mb-1">ملاحظات</span>
                                                    <p className="text-sm text-slate-600 dark:text-slate-400 italic">
                                                        {item.notes}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-center">
                            <button
                                onClick={() => setIsHistoryOpen(false)}
                                className="px-8 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold transition-all"
                            >
                                إغلاق السجل
                            </button>
                        </div>
                    </DialogContent>
                </Dialog>

                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent className="bg-white dark:bg-slate-900 border-none rounded-3xl shadow-2xl" dir="rtl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-xl font-bold text-rose-600 flex items-center gap-2">
                                <Trash2 className="w-6 h-6" />
                                تأكيد الحذف
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base py-2">
                                هل أنت متأكد من رغبتك في حذف <span className="font-bold text-slate-900 dark:text-slate-100">{selectedEntry?.rank} / {selectedEntry?.name}</span> من كشف الملاحظة السرية؟
                                <br />
                                لا يمكن التراجع عن هذا الإجراء.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-3 mt-4">
                            <AlertDialogAction
                                onClick={async (e) => {
                                    e.preventDefault();
                                    if (!selectedEntry) return;
                                    setIsDeleting(true);
                                    try {
                                        const response = await axios.delete(route('secret-monitoring.destroy', { id: selectedEntry.id }));
                                        if (response.data.success) {
                                            toast.success(response.data.message);
                                            setIsDeleteDialogOpen(false);
                                            router.reload();
                                        }
                                    } catch (error) {
                                        toast.error('حدث خطأ أثناء الحذف');
                                    } finally {
                                        setIsDeleting(false);
                                    }
                                }}
                                disabled={isDeleting}
                                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-6 h-11 transition-all shadow-lg shadow-rose-500/20 font-bold"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin ml-2" />
                                        جاري الحذف...
                                    </>
                                ) : 'نعم، قم بالحذف'}
                            </AlertDialogAction>
                            <AlertDialogCancel className="rounded-xl px-6 h-11 border-slate-200 dark:border-slate-800 font-bold">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .dataTables_wrapper .dt-buttons {
                    padding: 1.5rem 2rem;
                    display: flex;
                    justify-content: flex-end;
                }
                .dataTables_info {
                    padding: 1.5rem 2rem;
                    text-align: right !important;
                    font-weight: 600;
                    color: #64748b;
                }
                .dataTables_paginate {
                    padding: 1.5rem 2rem;
                }
                table.dataTable thead th {
                                    background: #f8fafc;
                                    color: #475569;
                                    font-weight: 800;
                                    text-transform: uppercase;
                                    letter-spacing: 0.025em;
                                    border-bottom: 2px solid #f1f5f9;
                                }
                .dark table.dataTable thead th {
                    background: #1e293b;
                    color: #94a3b8;
                    border-bottom-color: #334155;
                }
                table.dataTable tbody td {
                    border-bottom: 1px solid #f1f5f9;
                }
                .dark table.dataTable tbody td {
                    border-bottom-color: #334155;
                }
            `}} />
        </DashboardLayout>
    );
}
