import { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LedgerRegisterDialog } from './components/LedgerRegisterDialog';
import type { LedgerDefinition } from '../../../types';
import { router, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { BookOpen, Eye, Plus, ArrowLeft, Search, ClipboardList, FolderOpen } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { highlightOptionLabel } from '@/lib/highlightMatch';

interface Props {
    ledgers: LedgerDefinition[];
    category: string;
    categories: { name: string; count: number; entries: number }[];
}

export default function LedgerCategoryPage() {
    const { ledgers = [], category, categories = [] } = usePage<any>().props as Props;
    const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
    const [selectedLedger, setSelectedLedger] = useState<LedgerDefinition | null>(null);
    const [search, setSearch] = useState('');

    // Reload data on mount to ensure counts are fresh
    useEffect(() => {
        router.reload({ only: ['ledgers', 'categories'] });
    }, []);

    const handleOpenRegister = (e: React.MouseEvent, ledger: LedgerDefinition) => {
        e.stopPropagation();
        setSelectedLedger(ledger);
        setRegisterDialogOpen(true);
    };

    const handleCloseRegister = useCallback(() => {
        setRegisterDialogOpen(false);
        setSelectedLedger(null);
    }, []);

    const handleRefresh = useCallback(() => {
        router.reload({ only: ['ledgers'] });
    }, []);

    // Filter ledgers by search
    const filteredLedgers = useMemo(() => {
        if (!search) return ledgers;
        return ledgers.filter(ledger =>
            ledger.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [ledgers, search]);

    const totalEntries = ledgers.reduce((sum, l) => sum + (l.entries_count || 0), 0);

    return (
        <DashboardLayout>
            <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-right" dir="rtl">
                <PageGradientHeader
                    title={category}
                    description={`تصفح الدفاتر في قسم ${category}`}
                    className="p-8 mb-4 sm:mb-8"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="text-right flex-1 space-y-2">
                            <h1 className="text-3xl text-white font-bold">{category}</h1>
                            <p className="text-lg text-blue-100 dark:text-blue-200">
                                {toArabicNumerals(ledgers.length)} دفتر • {toArabicNumerals(totalEntries)} قيد
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-inner">
                            <FolderOpen className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Back button and Search */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        onClick={() => router.visit('/ledgers')}
                        className="gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>العودة للأقسام</span>
                    </Button>
                    <div className="relative group flex-1">
                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors w-5 h-5 pointer-events-none" />
                        <Input
                            placeholder="ابحث عن دفتر..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-12 pr-12 text-base rounded-xl border-slate-200 focus:ring-4 focus:ring-blue-100 shadow-sm transition-all bg-white"
                        />
                    </div>
                </div>

                {/* Ledgers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredLedgers.length > 0 ? (
                        filteredLedgers.map(ledger => (
                            <Card
                                key={ledger.id}
                                className="group border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:shadow-xl hover:border-blue-400 transition-all duration-300 rounded-xl overflow-hidden cursor-pointer"
                                onClick={() => {
                                    if (ledger.id === 'cultural-parade-ledger') {
                                        router.visit('/cultural-parade');
                                    } else if (ledger.id === 'promotions-ledger') {
                                        router.visit('/promotions?tab=history');
                                    } else {
                                        router.visit(`/ledgers/${ledger.id}`);
                                    }
                                }}
                            >
                                <CardContent className="p-5 space-y-4">
                                    {/* Icon */}
                                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors mx-auto">
                                        <BookOpen className="w-7 h-7" />
                                    </div>

                                    {/* Title */}
                                    <div className="text-center">
                                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 transition-colors line-clamp-2 text-center-im">
                                            {search ? highlightOptionLabel(ledger.name, search) : ledger.name}
                                        </h3>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                                        <span style={{fontSize: '15px !important'}} className="text-blue-600 font-bold">{toArabicNumerals(ledger.entries_count || 0)}</span>
                                        <span>قيد</span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-center gap-2 pt-2">
                                        <Button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (ledger.id === 'cultural-parade-ledger') {
                                                    router.visit('/cultural-parade');
                                                } else if (ledger.id === 'promotions-ledger') {
                                                    router.visit('/promotions?tab=history');
                                                } else {
                                                    router.visit(`/ledgers/${ledger.id}`);
                                                }
                                            }}
                                            size="sm"
                                            variant="outline"
                                            className="gap-1.5"
                                        >
                                            <Eye className="w-4 h-4" />
                                            <span>عرض التفاصيل</span>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                            <BookOpen className="w-16 h-16 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
                            <p className="text-xl text-slate-500 dark:text-slate-400 font-medium">لم يتم العثور على دفاتر مطابقة</p>
                        </div>
                    )}
                </div>
            </div>

            <LedgerRegisterDialog
                open={registerDialogOpen}
                ledger={selectedLedger}
                onClose={handleCloseRegister}
                onRefresh={handleRefresh}
            />
        </DashboardLayout>
    );
}
