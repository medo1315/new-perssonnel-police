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
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { usePermissions } from '@/hooks/usePermissions';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Entry {
    id: number;
    person_id: number | null;
    name: string;
    rank: string;
    police_number: string;
    reasons: string;
    decision_number: string;
    decision_date: string;
    notes: string;
    hireDate: string | null;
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
            render: (data: any, _type: any, row: any) => `
                <div class="cursor-pointer group text-right" data-action="view-person" data-person-id="${row.person_id}">
                    <span class="font-black text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">${data}</span>
                </div>
            `,
        },
        {
            title: 'الدرجة',
            data: 'rank',
            className: 'text-center font-bold text-slate-700 dark:text-slate-300',
            width: '100px',
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            render: (data: any) => toArabicNumerals(data),
            className: 'text-center',
        },
        {
            title: 'أسباب الملاحظة',
            data: 'reasons',
            className: 'text-center',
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
            title: 'رقم القرار',
            data: 'decision_number',
            render: (data: any) => `<span class="text-sm font-bold text-slate-700 dark:text-slate-300 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">${data ? toArabicNumerals(data) : '-'}</span>`,
            className: 'text-center',
        },
        {
            title: 'تاريخ القرار',
            data: 'decision_date',
            render: (data: any) => `<span class="text-sm font-medium text-blue-600 dark:text-blue-400">${data ? formatDateArabic(data) : '-'}</span>`,
            className: 'text-center',
        },
        {
            title: 'ملاحظات',
            data: 'notes',
            className: 'text-center',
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
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    return (
        <DashboardLayout>
            <Head title="الملاحظة السرية" />
            <div className="flex flex-col gap-8 p-6" dir="rtl">
                <PageGradientHeader
                    title="الملاحظة السرية"
                    description="إدارة ومتابعة الأفراد الموضوعين تحت المتابعة الأمنية والرقابة السرية"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white font-bold leading-tight">الملاحظة السرية</h1>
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
                            <span className="text-right font-mono font-semibold flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                كشف الملاحظة السرية - {toArabicNumerals(totalCount)} فرد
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
                                columns={columns}
                                data={entries}
                                search={search}
                                options={{
                                    processing: true,
                                    order: [],
                                    dom: 'Brtip',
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
                    padding: 1.25rem 1rem !important;
                    border-bottom: 2px solid #f1f5f9;
                }
                .dark table.dataTable thead th {
                    background: #1e293b;
                    color: #94a3b8;
                    border-bottom-color: #334155;
                }
                table.dataTable tbody td {
                    padding: 1.25rem 1rem !important;
                    border-bottom: 1px solid #f1f5f9;
                }
                .dark table.dataTable tbody td {
                    border-bottom-color: #334155;
                }
            `}} />
        </DashboardLayout>
    );
}
