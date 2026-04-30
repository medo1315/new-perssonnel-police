import { useState, useEffect, useMemo, useRef } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, Loader2, Users, Database, Plus } from "lucide-react";
import axios from 'axios';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { CustomDataTable } from '@/components/ui/data-table';
import { LedgerRegisterDialog } from '@/pages/dashboard/ledgers/components/LedgerRegisterDialog';
import { type LedgerDefinition } from '@/types';

interface Personnel {
    id: string | number;
    name: string;
    rank: string;
    department: string;
    subDepartment: string;
    police_number: string | number;
    governorate: string;
    fromDate?: string | null;
    toDate?: string | null;
}

interface StatisticsDetailDialogProps {
    isOpen: boolean;
    onClose: () => void;
    category: string;
    label: string;
}

export function StatisticsDetailDialog({ isOpen, onClose, category, label }: StatisticsDetailDialogProps) {
    const [personnel, setPersonnel] = useState<Personnel[]>([]);
    const [loading, setLoading] = useState(false);
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [ledger, setLedger] = useState<LedgerDefinition | null>(null);
    const tableRef = useRef<any>(null);

    const categoryLedgerMapping: Record<string, string> = {
        'annual_leave': 'annual-leave-ledger',
        'emergency_leave': 'emergency-leave-ledger',
        'sick_leave': 'sick-leave-ledger',
        'special_leave': 'special-leave-ledger',
        'hajj_leave': 'hajj-umrah-ledger',
        'internal_mission': 'internal-mission-ledger',
        'external_mission': 'external-mission-ledger',
        'peacekeeping_mission': 'peacekeeping-mission-ledger',
        'daily_mission': 'daily-mission-ledger',
        'internal_secondment': 'internal-delegation-ledger',
        'external_secondment': 'external-delegation-ledger',
        'foreign_secondment': 'foreign-ministry-secondment-ledger',
        'absent': 'absent-personnel-ledger',
        'hospital': 'disease-reporting-ledger',
        'suspension': 'suspended-personnel-ledger',
    };

    const fetchLedgerDefinition = async (ledgerId: string) => {
        try {
            const response = await axios.get(route('ledgers.definition', ledgerId));
            if (response.data.success) {
                setLedger(response.data.ledger);
            }
        } catch (error) {
            console.error('Failed to fetch ledger definition:', error);
        }
    };

    useEffect(() => {
        if (isOpen && category) {
            fetchPersonnel();
            const ledgerId = categoryLedgerMapping[category];
            if (ledgerId) {
                fetchLedgerDefinition(ledgerId);
            } else {
                setLedger(null);
            }
        }
    }, [isOpen, category]);

    const fetchPersonnel = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route('dashboard.category-personnel'), {
                params: { category }
            });
            setPersonnel(response.data);
        } catch (error) {
            console.error('Failed to fetch personnel:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        const api = tableRef.current?.getApi();
        if (api) {
            api.button('.buttons-print').trigger();
        }
    };

    const columns = useMemo(() => {
        const base = [
            {
                title: 'م',
                data: null,
                className: 'text-center font-bold w-12',
                render: (_d: any, _t: any, _r: any, meta: any) => toArabicNumerals(meta.row + 1),
                searchable: false,
            },
            {
                title: 'الاسم',
                data: 'name',
                className: 'min-w-[160px]',
                render: (_d: any, _t: any, row: any) => `
                    <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
                        ${row.name}
                    </span>
                `,
                orderable: true,
            },
            {
                title: 'الدرجات',
                data: 'rank',
                className: 'min-w-[100px]',
                render: (d: any) => `<span class="text-blue-800 dark:text-blue-300 font-bold">${d}</span>`,
                orderable: true,
            },
            {
                title: 'رقم الشرطة',
                data: 'police_number',
                className: 'min-w-[90px] font-semibold',
                render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(d)}</span>`,
                orderable: true,
            },
            {
                title: 'الجهة الفرعية',
                data: 'subDepartment',
                className: 'min-w-[140px]',
                render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${d || '-'}</span>`,
                orderable: true,
            },
            {
                title: 'المحافظة',
                data: 'governorate',
                className: 'min-w-[100px]',
                render: (d: any) => `<span class="text-slate-600 dark:text-white font-bold">${d || '-'}</span>`,
                orderable: true,
            }
        ];

        if (['annual_leave', 'emergency_leave', 'sick_leave', 'special_leave', 'hajj_leave', 'rest'].includes(category)) {
            base.push(
                {
                    title: 'من',
                    data: 'fromDate',
                    className: 'min-w-[100px]',
                    render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${d || '-'}</span>`,
                    orderable: true,
                    searchable: false,
                } as any,
                {
                    title: 'إلى',
                    data: 'toDate',
                    className: 'min-w-[100px]',
                    render: (d: any) => `<span class="text-slate-700 dark:text-white font-bold">${d || '-'}</span>`,
                    orderable: true,
                    searchable: false,
                } as any,
            );
        }

        return base;
    }, [category]);

    useEffect(() => {
        const handleClick = (e: Event) => {
            if (!isOpen) return;
            const target = e.target as HTMLElement;
            const nameSpan = target.closest('[data-action="view-name"]');

            if (nameSpan) {
                const id = nameSpan.getAttribute('data-person-id');
                if (id) {
                    onClose();
                    router.visit(`/personnel/view/${id}`);
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [isOpen, onClose]);

    const categoryRoutes: Record<string, string> = {
        'annual_leave': route('vacations.index'),
        'emergency_leave': route('vacations.index'),
        'sick_leave': route('vacations.index'),
        'special_leave': route('vacations.index'),
        'hajj_leave': route('vacations.index'),
        'rest': route('rests.index'),
        'internal_mission': route('missions.index'),
        'external_mission': route('missions.index'),
        'peacekeeping_mission': route('missions.index'),
        'daily_mission': route('missions.index'),
        'internal_secondment': route('secondments.index'),
        'external_secondment': route('secondments.index'),
        'foreign_secondment': route('secondments.index'),
        'teams': route('teams.index'),
        'absent': route('absences.index'),
        'hospital': route('hospitals.index'),
        'suspension': route('ledgers.view', 'suspended-personnel-ledger'),
        'actual_present': route('persons.index'),
    };

    const isMissionOrSecondment = [
        'internal_mission',
        'external_mission',
        'peacekeeping_mission',
        'daily_mission',
        'internal_secondment',
        'external_secondment',
        'foreign_secondment'
    ].includes(category);

    const handleViewLedger = () => {
        const url = categoryRoutes[category];
        if (url) {
            onClose();
            router.visit(url);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-1200 h-[85vh] overflow-hidden flex flex-col p-0 border-0 shadow-2xl bg-white dark:bg-slate-900 rounded-2xl" dir="rtl">
                <DialogHeader className="p-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800 flex flex-row items-center justify-between">
                    <DialogTitle className="flex items-center gap-3 text-xl font-bold text-slate-800 dark:text-slate-100">
                        <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mr-4">
                            <Users className="w-6 h-6" />
                        </div>
                        <span>تفاصيل: {label}</span>
                        <span className="text-sm font-normal text-slate-500 mr-2">
                            ({toArabicNumerals(personnel.length)} فرد)
                        </span>
                    </DialogTitle>
                    <div className="flex gap-2">
                        {ledger && !isMissionOrSecondment && (
                            <Button
                                variant="default"
                                size="sm"
                                onClick={() => setRegisterDialogOpen(true)}
                                className="gap-2 h-9 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all hover:scale-[1.02]"
                            >
                                <Plus className="w-4 h-4" />
                                <span>تسجيل جديد</span>
                            </Button>
                        )}
                        {categoryRoutes[category] && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleViewLedger}
                                className="gap-2 h-9 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                            >
                                <Database className="w-4 h-4" />
                                <span>{category === 'rest' ? 'عرض صفحة الراحات' : 'عرض الدفتر بالكامل'}</span>
                            </Button>
                        )}
                        {/* <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePrint}
                            className="gap-2 h-9 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                            disabled={loading || personnel.length === 0}
                        >
                            <Printer className="w-4 h-4" />
                            <span>طباعة الكشف</span>
                        </Button> */}
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                            <p className="text-slate-500 dark:text-slate-400 font-medium">جاري تحميل البيانات...</p>
                        </div>
                    ) : (
                        <div className="custom-datatable-container no-internal-buttons">
                            <style>{`
                                        .no-internal-buttons .dt-buttons {
                                            position: absolute;
                                            visibility: hidden;
                                            pointer-events: none;
                                        }
                                        .no-internal-buttons .dataTables_filter { display: none !important; }
                                    `}</style>
                            <CustomDataTable
                                ref={tableRef}
                                data={personnel}
                                columns={columns}
                                options={{
                                    pageLength: 100,
                                    dom: 'Brt', // B is needed for buttons to be initialized
                                    buttons: [
                                        {
                                            extend: 'print',
                                            text: 'طباعة',
                                            className: 'buttons-print', // Explicitly add class
                                            title: `كشف بأسماء الأفراد: ${label}`,
                                            customize: function (win: any) {
                                                const $ = (window as any).$ || (window as any).jQuery;
                                                if (!$) {
                                                    console.error('jQuery not found for print customization');
                                                    return;
                                                }

                                                $(win.document.body).css('direction', 'rtl');
                                                $(win.document.body).find('h1').hide();

                                                const header = `
                                                            <div style="text-align: center; margin-bottom: 20px;">
                                                                <img src="/build/assets/statheader-D_jRIDmI.png" style="width: 100%; max-height: 150px; object-fit: contain;" />
                                                                <div style="margin-top: 10px; font-weight: bold; font-size: 22px; border-bottom: 3px solid #000; display: inline-block; padding-bottom: 5px;">كشف بأسماء الأفراد: ${label}</div>
                                                            </div>
                                                        `;

                                                const footer = `
                                                            <div style="margin-top: 50px;">
                                                                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 20px;">
                                                                    <div style="text-align: center; width: 45%;">
                                                                        <div style="font-weight: bold; font-size: 18px;">عقيد / أحمد ابراهيم</div>
                                                                        <div style="font-size: 16px; margin-top: 5px;">رئيس قسم شئون الأفراد</div>
                                                                    </div>
                                                                    <div style="text-align: center; width: 45%;">
                                                                        <div style="font-weight: bold; font-size: 18px;">عميد / محمد ممدوح الكفراوي</div>
                                                                        <div style="font-size: 16px; margin-top: 5px;">مدير إدارة الشئون الإدارية</div>
                                                                    </div>
                                                                </div>
                                                                <div style="text-align: left; margin-top: 20px; font-size: 14px;">
                                                                    تحريراً في : ${formatDateArabic(new Date())}
                                                                </div>
                                                                <div style="margin-top: 30px; text-align: center;">
                                                                    <img src="/build/assets/statfoter-PxrUBdG5.png" style="width: 100%; max-height: 80px; object-fit: contain;" />
                                                                </div>
                                                            </div>
                                                        `;

                                                $(win.document.body).prepend(header);
                                                $(win.document.body).append(footer);

                                                $(win.document.body).find('table')
                                                    .addClass('compact')
                                                    .css('font-size', '14px')
                                                    .css('width', '100%')
                                                    .css('border-collapse', 'collapse');

                                                $(win.document.body).find('table th, table td')
                                                    .css('border', '1px solid #000')
                                                    .css('padding', '10px')
                                                    .css('text-align', 'center');

                                                $(win.document.body).find('table th').css('background-color', '#f8fafc');
                                            }
                                        }
                                    ],
                                } as any}
                            />
                        </div>
                    )}
                </div>
            </DialogContent>

            {ledger && (
                <LedgerRegisterDialog
                    open={registerDialogOpen}
                    onClose={() => setRegisterDialogOpen(false)}
                    ledger={ledger}
                    onRefresh={() => {
                        setRegisterDialogOpen(false);
                        fetchPersonnel();
                        // Re-fetch parent statistics? Dashboard will handle its own refresh usually via router
                    }}
                />
            )}
        </Dialog>
    );
}
