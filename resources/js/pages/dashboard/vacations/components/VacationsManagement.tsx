import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Users, Clock, AlertCircle, FileText, Search, Loader2, BookOpen } from 'lucide-react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';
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
}

interface VacationsManagementProps {
    departmentId?: number | string | null;
    subDepartmentId?: number | string | null;
    rankId?: number | string | null;
    governorateId?: number | string | null;
    globalSearch?: string;
    showTabs?: boolean;
    countMode?: 'active' | 'all';
}

export function VacationsManagement({
    departmentId,
    subDepartmentId,
    rankId,
    governorateId,
    globalSearch = '',
    showTabs = true,
    countMode = 'active'
}: VacationsManagementProps) {
    const [loading, setLoading] = useState(true);
    const [entries, setEntries] = useState<VacationEntry[]>([]);
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [ledgerNames, setLedgerNames] = useState<Record<string, string>>({});
    const [activeTypeKey, setActiveTypeKey] = useState<string>('annual');
    const [search, setSearch] = useState(globalSearch);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (countMode === 'all') params.all = 1;

            if (departmentId) params.department_id = departmentId;
            if (subDepartmentId) params.sub_department_id = subDepartmentId;
            if (rankId) params.rank_id = rankId;
            if (governorateId) params.governorate_id = governorateId;

            const response = await axios.get('/api/vacations/data', { params });
            const allEntries = response.data.activeEntries || [];
            setEntries(allEntries);
            setCounts(response.data.counts);
            setLedgerNames(response.data.ledgerNames);
        } catch (error) {
            console.error('Failed to fetch vacation data:', error);
        } finally {
            setLoading(false);
        }
    }, [departmentId, subDepartmentId, rankId, governorateId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        setSearch(globalSearch);
    }, [globalSearch]);

    const filteredEntries = entries.filter(entry => {
        const matchesType = activeTypeKey === 'all' || entry.type_key === activeTypeKey;
        const matchesSearch = !search ||
            entry.name.includes(search) ||
            entry.rank.includes(search) ||
            entry.sub_department.includes(search) ||
            entry.type.includes(search);
        return matchesType && matchesSearch;
    });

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
            className: 'text-center font-bold min-w-[150px]',
            render: (data: any, _type: any, row: any) => `
                <div class="flex flex-col items-center justify-center cursor-pointer" onclick="window.location.href='/personnel/view/${row.person_id}'">
                    <span class="font-bold text-blue-700 hover:underline text-sm">${data}</span>
                    <span class="text-xs text-slate-500 font-medium mt-0.5">${row.rank}</span>
                </div>
            `,
        },
        {
            title: 'الجهة',
            data: 'sub_department',
            className: 'text-center font-bold',
            render: (data: any) => `<span class="font-bold text-slate-700 dark:text-slate-200 text-sm">${data || '-'}</span>`,
        },
        {
            title: 'نوع الأجازة',
            data: 'type',
            className: 'text-center font-bold',
            render: (data: any) => `
                <span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                    ${data}
                </span>
            `,
        },
        {
            title: 'من',
            data: 'fromDate',
            className: 'text-center font-bold',
            render: (data: any) => `<span class="font-bold text-slate-700 dark:text-slate-200 text-sm">${formatDateArabic(data)}</span>`,
        },
        {
            title: 'إلى',
            data: 'toDate',
            className: 'text-center font-bold',
            render: (data: any) => `<span class="font-bold text-slate-700 dark:text-slate-200 text-sm">${formatDateArabic(data)}</span>`,
        },
        {
            title: 'المدة',
            data: 'duration',
            className: 'text-center font-bold',
            render: (data: any) => `<span class="font-bold text-slate-700 dark:text-slate-200 text-sm">${toArabicNumerals(data)} يوم</span>`,
        }
    ];

    const typeIcons: Record<string, any> = {
        'all': Users,
        'annual': Calendar,
        'emergency': Clock,
        'sick': AlertCircle,
        'special': FileText,
        'omrah': BookOpen,
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-slate-500 font-bold">جاري تحميل بيانات الأجازات...</p>
            </div>
        );
    }

    return (
        <Card className="border-0 shadow-none bg-transparent font-sans">
            <CardContent className="px-0 pt-0 space-y-6">
                {showTabs && (
                    <Tabs value={activeTypeKey} onValueChange={setActiveTypeKey} dir="rtl" className="w-full">
                        <TabsList className="w-full flex h-14 p-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl gap-2 shadow-md overflow-x-auto overflow-y-hidden no-scrollbar">
                            <TabsTrigger
                                value="all"
                                className="flex-1 min-w-[100px] flex items-center justify-center gap-2 h-full rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-blue-600 data-[state=active]:shadow-md transition-all duration-300 group font-bold text-sm"
                            >
                                <div className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-700/50 group-data-[state=active]:bg-blue-50 dark:group-data-[state=active]:bg-blue-900/20 group-data-[state=active]:text-blue-600 transition-colors">
                                    <Users className="w-4 h-4" />
                                </div>
                                <span className="whitespace-nowrap">الكل</span>
                                <span className="text-xl font-black mr-1 text-slate-500 dark:text-slate-400 group-data-[state=active]:text-blue-600 transition-colors">
                                    ({toArabicNumerals(entries.length)})
                                </span>
                            </TabsTrigger>
                            {Object.entries(ledgerNames)
                                .map(([key, name]) => {
                                    const Icon = typeIcons[key] || Calendar;
                                    const cleanName = name.replace('أجازات ', '').replace('أجازة ', '');
                                    return (
                                        <TabsTrigger
                                            key={key}
                                            value={key}
                                            className="flex-1 min-w-[100px] flex items-center justify-center gap-2 h-full rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-blue-600 data-[state=active]:shadow-md transition-all duration-300 group font-bold text-sm"
                                        >
                                            <div className="p-1.5 rounded-md group-data-[state=active]:bg-blue-50 dark:group-data-[state=active]:bg-blue-900/20 group-data-[state=active]:text-blue-600 transition-colors">
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <span className="whitespace-nowrap">{cleanName}</span>
                                            <span className="text-xl font-black mr-1 text-slate-500 dark:text-slate-400 group-data-[state=active]:text-blue-600 transition-colors">
                                                ({toArabicNumerals(counts[key] || 0)})
                                            </span>
                                        </TabsTrigger>
                                    );
                                })}
                        </TabsList>
                    </Tabs>
                )}

                <div className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input
                            placeholder="بحث في النتائج المعروضة..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pr-9"
                        />
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => router.visit(route('vacations.index'))}
                        className="gap-2"
                    >
                        <BookOpen className="w-4 h-4" />
                        الواجهة الكاملة
                    </Button>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    <CustomDataTable
                        columns={columns}
                        data={filteredEntries}
                        options={{
                            pageLength: 10,
                            lengthMenu: [[10, 25, 50, -1], [10, 25, 50, "الكل"]],
                            dom: 'lrtip',
                        }}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
