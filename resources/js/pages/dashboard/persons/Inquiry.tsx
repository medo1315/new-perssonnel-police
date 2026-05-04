import { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { Search, Filter, Download, User, Calendar, Briefcase, GraduationCap, Building2, X, FilterX, FileSearch, Shield, Loader2, Printer } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, useRemember } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic, calculateDetailedAgeArabic } from '@/lib/utils';
import FilterBuilder, { FilterConfig } from '@/components/ui/filterBuilder';
import { SelectOption } from '@/components/ui/react-select-wrapper';
import { Rank, RankCategory, Governate } from '@/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface InquiryProps {
    ranks: Rank[];
    rankCategories: RankCategory[];
    governates: Governate[];
}

export default function Inquiry({ ranks, rankCategories, governates }: InquiryProps) {
    const tableRef = useRef<any>(null);
    const [search, setSearch] = useRemember('', 'inquiry-search');
    const [inputValue, setInputValue] = useState(search);
    const [showFilter, setShowFilter] = useRemember(false, 'inquiry-show-filter');

    // Filter states
    const [rankIds, setRankIds] = useRemember<any[]>([], 'inquiry-rank-ids');
    const [rankCategoryId, setRankCategoryId] = useRemember<string>('', 'inquiry-rank-cat-id');
    const [age, setAge] = useRemember<string>('', 'inquiry-age');
    const [serviceRange, setServiceRange] = useRemember<string>('', 'inquiry-service-range');
    const [governorateId, setGovernorateId] = useRemember<string>('', 'inquiry-gov-id');
    const [religion, setReligion] = useRemember<string>('', 'inquiry-religion');
    const [targetDate, setTargetDate] = useRemember<string>(new Date().toISOString().split('T')[0], 'inquiry-target-date');

    // Exclusion switches
    const [excludeWeaponsBan, setExcludeWeaponsBan] = useRemember<boolean>(false, 'inquiry-exclude-weapons');
    const [excludeMedicalDecisions, setExcludeMedicalDecisions] = useRemember<boolean>(false, 'inquiry-exclude-medical');
    const [excludeSuspended, setExcludeSuspended] = useRemember<boolean>(false, 'inquiry-exclude-suspended');
    const [excludeAbsent, setExcludeAbsent] = useRemember<boolean>(false, 'inquiry-exclude-absent');
    const [excludePeacekeeping, setExcludePeacekeeping] = useRemember<boolean>(false, 'inquiry-exclude-peacekeeping');
    const [excludeUniversityEnrollment, setExcludeUniversityEnrollment] = useRemember<boolean>(false, 'inquiry-exclude-university');
    const [excludeForeignMinistry, setExcludeForeignMinistry] = useRemember<boolean>(false, 'inquiry-exclude-foreign-ministry');
    const [excludeJudicialAndReserve, setExcludeJudicialAndReserve] = useRemember<boolean>(false, 'inquiry-exclude-judicial-reserve');
    const [excludeSecretObservation, setExcludeSecretObservation] = useRemember<boolean>(false, 'inquiry-exclude-secret-obs');

    // Print range
    // Selection for print (Range string like "1-5, 8")
    const [printRange, setPrintRange] = useRemember<string>('', 'inquiry-print-range');

    const filtersRef = useRef<any>({
        search: search,
        rank_ids: rankIds,
        rank_category_id: rankCategoryId,
        age: age,
        service_range: serviceRange,
        governorate_id: governorateId,
        religion: religion,
        target_date: targetDate,
        exclude_weapons_ban: excludeWeaponsBan,
        exclude_medical_decisions: excludeMedicalDecisions,
        exclude_suspended: excludeSuspended,
        exclude_absent: excludeAbsent,
        exclude_peacekeeping: excludePeacekeeping,
        exclude_university_enrollment: excludeUniversityEnrollment,
        exclude_foreign_ministry: excludeForeignMinistry,
        exclude_judicial_and_reserve: excludeJudicialAndReserve,
        exclude_secret_observation: excludeSecretObservation,
        print_range: printRange,
    });

    useEffect(() => {
        filtersRef.current = {
            search,
            rank_ids: rankIds,
            rank_category_id: rankCategoryId,
            age: age,
            service_range: serviceRange,
            governorate_id: governorateId,
            religion: religion,
            target_date: targetDate,
            exclude_weapons_ban: excludeWeaponsBan,
            exclude_medical_decisions: excludeMedicalDecisions,
            exclude_suspended: excludeSuspended,
            exclude_absent: excludeAbsent,
            exclude_peacekeeping: excludePeacekeeping,
            exclude_university_enrollment: excludeUniversityEnrollment,
            exclude_foreign_ministry: excludeForeignMinistry,
            exclude_judicial_and_reserve: excludeJudicialAndReserve,
            exclude_secret_observation: excludeSecretObservation,
        print_range: printRange,
    };
}, [search, rankIds, rankCategoryId, age, serviceRange, governorateId, religion, targetDate, excludeWeaponsBan, excludeMedicalDecisions, excludeSuspended, excludeAbsent, excludePeacekeeping, excludeUniversityEnrollment, excludeForeignMinistry, excludeJudicialAndReserve, excludeSecretObservation, printRange]);

    const rankCategoryOptions: SelectOption[] = useMemo(() => rankCategories.map(c => ({ value: String(c.id), label: c.title })), [rankCategories]);

    const rankOptions: SelectOption[] = useMemo(() => {
        let filteredRanks = ranks;
        if (rankCategoryId) {
            const catId = typeof rankCategoryId === 'object' ? (rankCategoryId as any).value : rankCategoryId;
            filteredRanks = ranks.filter(r => String(r.rank_category_id) === String(catId));
        }
        return filteredRanks.map(r => ({ value: String(r.id), label: r.title }));
    }, [ranks, rankCategoryId]);

    const governorateOptions: SelectOption[] = useMemo(() => governates.map(g => ({ value: String(g.id), label: g.governate_name })), [governates]);


    const serviceRangeOptions: SelectOption[] = useMemo(() => {
        const options: SelectOption[] = [];
        for (let i = 1; i <= 40; i++) {
            options.push({ value: String(i), label: `تم ${toArabicNumerals(i)} ${i <= 10 ? 'سنوات' : 'سنة'}` });
        }
        return options;
    }, []);

    const filters: FilterConfig[] = [
        {
            label: 'فئة الدرجة',
            name: 'rank_category_id',
            type: 'select',
            placeholder: 'اختر فئة الدرجة',
            options: rankCategoryOptions,
            value: rankCategoryId,
            onChange: (val) => {
                setRankCategoryId(val);
                setRankIds([]); // Reset ranks when category changes
            },
        },
        {
            label: 'الدرجات المجمعة',
            name: 'rank_ids',
            type: 'select',
            placeholder: 'اختر الدرجات المجمعة',
            options: rankOptions,
            value: rankIds,
            onChange: (val) => setRankIds(val),
            isMulti: true,
        },
        {
            label: 'السن لا يتجاوز',
            name: 'age',
            type: 'number',
            placeholder: 'مثال: 40',
            value: age,
            onChange: setAge,
        },
        {
            label: 'حتى تاريخ',
            name: 'target_date',
            type: 'date',
            value: targetDate,
            onChange: setTargetDate,
        },
        {
            label: 'مدة الخدمة',
            name: 'service_range',
            type: 'select',
            placeholder: 'اختر مدة الخدمة',
            options: serviceRangeOptions,
            value: serviceRange,
            onChange: setServiceRange,
        },
        {
            label: 'المحافظة',
            name: 'governorate_id',
            type: 'select',
            placeholder: 'اختر المحافظة',
            options: governorateOptions,
            value: governorateId,
            onChange: setGovernorateId,
        },
        {
            label: 'الديانة',
            name: 'religion',
            type: 'select',
            placeholder: 'اختر الديانة',
            options: [
                { value: 'muslim', label: 'مسلم' },
                { value: 'christian', label: 'مسيحي' },
            ],
            value: religion,
            onChange: setReligion,
        },
    ];

    const resetFilters = () => {
        setRankIds([]);
        setRankCategoryId('');
        setAge('');
        setTargetDate(new Date().toISOString().split('T')[0]);
        setServiceRange('');
        setGovernorateId('');
        setReligion('');
        setSearch('');
        setInputValue('');
        setExcludeWeaponsBan(false);
        setExcludeMedicalDecisions(false);
        setExcludeSuspended(false);
        setExcludeAbsent(false);
        setExcludePeacekeeping(false);
        setExcludeUniversityEnrollment(false);
        setExcludeForeignMinistry(false);
        setExcludeJudicialAndReserve(false);
        setExcludeSecretObservation(false);
        setPrintRange('');
    };

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputValue !== search) {
                setSearch(inputValue);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [inputValue]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (api) {
                api.ajax.reload(null, false);
            }
        }, 300);
        return () => clearTimeout(timeOutId);
    }, [search, rankIds, rankCategoryId, age, targetDate, serviceRange, governorateId, religion, excludeWeaponsBan, excludeMedicalDecisions, excludeSuspended, excludeAbsent, excludePeacekeeping, excludeUniversityEnrollment, excludeForeignMinistry, excludeJudicialAndReserve, excludeSecretObservation]);

    const ajaxConfig = useMemo(() => ({
        url: '/api/personnel/inquiry-data',
        type: 'GET',
        data: (d: any) => {
            const currentRanks = filtersRef.current.rank_ids;
            d.rank_ids = Array.isArray(currentRanks) ? currentRanks.map((o: any) => o.value).join(',') : (currentRanks as any)?.value || '';
            d.rank_category_id = (filtersRef.current.rank_category_id as any)?.value || filtersRef.current.rank_category_id || '';
            d.age = filtersRef.current.age;
            d.target_date = filtersRef.current.target_date;
            d.service_range = (filtersRef.current.service_range as any)?.value || filtersRef.current.service_range || '';
            d.governorate_id = (filtersRef.current.governorate_id as any)?.value || filtersRef.current.governorate_id || '';
            d.religion = (filtersRef.current.religion as any)?.value || filtersRef.current.religion || '';
            d.exclude_weapons_ban = filtersRef.current.exclude_weapons_ban;
            d.exclude_medical_decisions = filtersRef.current.exclude_medical_decisions;
            d.exclude_suspended = filtersRef.current.exclude_suspended;
            d.exclude_absent = filtersRef.current.exclude_absent;
            d.exclude_peacekeeping = filtersRef.current.exclude_peacekeeping;
            d.exclude_university_enrollment = filtersRef.current.exclude_university_enrollment;
            d.exclude_foreign_ministry = filtersRef.current.exclude_foreign_ministry;
            d.exclude_judicial_and_reserve = filtersRef.current.exclude_judicial_and_reserve;
            d.exclude_secret_observation = filtersRef.current.exclude_secret_observation;
            d.search = { value: filtersRef.current.search, regex: false };
            return d;
        }
    }), []);

    const columns = [
        {
            title: 'م',
            data: 'DT_RowIndex',
            className: 'text-center font-bold w-12',
            render: (data: any) => toArabicNumerals(data),
            searchable: false,
            orderable: false,
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'min-w-[180px]',
            render: (d: any, _t: any, row: any) => `
                <div class="flex flex-col">
                    <span class="font-bold text-blue-700 cursor-pointer hover:underline" data-action="view" data-id="${row.id}">${d}</span>
                    <span class="text-xs text-slate-500">${row.rank_title || '-'}</span>
                    ${row.is_transferred ? `<span class="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-sm px-1 mt-0.5 w-fit">منقول خارجياً</span>` : ''}
                </div>
            `,
            searchable: true,
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            render: (d: any) => toArabicNumerals(d),
            className: 'text-center'
        },
        {
            title: 'الجهة',
            data: 'sub_department_name',
            render: (d: any) => d || '-',
            searchable: false,
            className: 'text-center',
        },
        {
            title: 'المحافظة',
            data: 'governate_name',
            render: (d: any) => d || '-',
            className: 'text-center',
            searchable: false,
        },
        {
            title: 'تاريخ الميلاد',
            data: 'birth_date',
            render: (d: any) => formatDateArabic(d),
            className: 'text-center',
            searchable: false,
        },
        {
            title: 'العمر',
            data: 'birth_date',
            render: (_: any, __: any, row: any) => calculateDetailedAgeArabic(row.birth_date, filtersRef.current.target_date),
            className: 'text-center whitespace-nowrap',
            searchable: false,
        },
        {
            title: 'مدة الخدمة',
            data: 'hire_date',
            render: (_: any, __: any, row: any) => calculateDetailedAgeArabic(row.hire_date, filtersRef.current.target_date),
            className: 'text-center whitespace-nowrap',
            searchable: false,
        },
    ];

    // Handle clicks for the "view" action
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const viewBtn = target.closest('[data-action="view"]');
            if (viewBtn) {
                const id = viewBtn.getAttribute('data-id');
                if (id) router.visit(`/personnel/view/${id}`);
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);
    const handlePrint = async () => {
        try {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (!api) {
                toast.error('لم يتم تحميل البيانات بعد.');
                return;
            }

            const dtParams = api.ajax.params() || {};
            const printParams = { ...dtParams, length: -1, start: 0 };

            // Replaces jQuery $.param to properly serialize nested objects for Laravel
            const buildQueryString = (params: any, prefix = '') => {
                const query: string[] = [];
                for (const key in params) {
                    if (params.hasOwnProperty(key)) {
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

            // Fetch all matching data with exact same parameters (filters & sorting) as the table
            const response = await fetch(`/api/personnel/inquiry-data?${queryString}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            const json = await response.json();
            const rawData = json.data || [];

            // Apply manual range selection (e.g., "1-5, 8")
            let data = rawData;

            if (printRange.trim()) {
                const selectedIndices = new Set<number>();
                const parts = printRange.split(/[,،]/); // Support both English and Arabic commas

                parts.forEach(part => {
                    const rangeMatch = part.match(/(\d+)\s*-\s*(\d+)/);
                    if (rangeMatch) {
                        const start = parseInt(rangeMatch[1]);
                        const end = parseInt(rangeMatch[2]);
                        for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
                            selectedIndices.add(i);
                        }
                    } else {
                        const single = parseInt(part.trim());
                        if (!isNaN(single)) {
                            selectedIndices.add(single);
                        }
                    }
                });

                if (selectedIndices.size > 0) {
                    // Filter matching 1-based indices from the full filtered/sorted dataset
                    data = rawData.filter((_: any, idx: number) => selectedIndices.has(idx + 1));
                }
            }

            if (data.length === 0) {
                toast.error('لا توجد بيانات للطباعة في النطاق المحدد.');
                return;
            }

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            const tableRows = data.map((p: any, index: number) => {
                // Number rows sequentially from 1 to N, regardless of what their original index was, per the user's request.
                const seqIndex = index + 1;

                return `
                    <tr>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(seqIndex)}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:right; font-weight:bold; font-size:15px; padding-right:8px; white-space:nowrap">
                            ${p.name}
                            ${p.is_transferred ? `<div style="font-size:10px; color:#dc2626; margin-top:2px">(منقول خارجياً)</div>` : ''}
                        </td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${p.rank_title || '-'}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(p.police_number || '-')}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px; font-family:'Arial'">${p.sub_department_name || '-'}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${p.governate_name || '-'}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${formatDateArabic(p.birth_date)}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(p.age)} سنة</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${formatDateArabic(p.hire_date)}</td>
                        <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; font-size:13px">${toArabicNumerals(p.service_duration)} سنة</td>
                    </tr>
                `;
            }).join('');

            printWindow.document.write(`
                <html dir="rtl">
                <head>
                    <title>تقرير الإستعلامات</title>
                    <style>
                        @page { size: landscape; margin: 10mm; }
                        @media print {
                            .no-print { display: none !important; }
                        }
                        body { font-family: 'Arial', sans-serif; padding: 10px; background: white; }
                        table { width: 100%; border-collapse: collapse; border: 2px solid #000; }
                        th { border: 1px solid #000; background: #f8fafc; padding: 8px; font-weight: bold; font-size: 15px; text-align: center; }
                        td { border: 1px solid #000; padding: 6px; }
                        h2 { text-align: center; margin-bottom: 20px; font-size: 20px; font-weight: 900; }
                        .no-print-btn {
                            position: fixed;
                            top: 20px;
                            left: 20px;
                            padding: 10px 20px;
                            background: #ef4444;
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            font-weight: bold;
                            z-index: 9999;
                        }
                    </style>
                </head>
                <body>
                    <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                    <h2>كشف بيانات الاستعلام (بتاريخ ${toArabicNumerals(formatDateArabic(targetDate))})</h2>
                    <table>
                        <thead>
                            <tr>
                                <th style="width:30px">م</th>
                                <th>الاسم</th>
                                <th style="width:100px">الدرجة</th>
                                <th style="width:80px">رقم الشرطة</th>
                                <th>الجهة</th>
                                <th style="width:90px">المحافظة</th>
                                <th style="width:100px">تاريخ الميلاد</th>
                                <th style="width:60px">العمر</th>
                                <th style="width:100px">تاريخ التعيين</th>
                                <th style="width:60px">مدة الخدمة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 500);

        } catch (error) {
            console.error('Print Error:', error);
            alert('حدث خطأ أثناء تحضير الطباعة');
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="صفحة الاستعلامات"
                    description="استعلام متقدم عن بيانات الأفراد بالقوات"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl font-bold text-white drop-shadow-sm">الإستعلامات</h1>
                            <p className="text-base text-blue-100/90 dark:text-blue-200/90">ابحث عن أي فرد باستخدام الفلاتر المتقدمة</p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg shadow-black/5">
                            <FileSearch className="w-10 h-10 text-white drop-shadow-sm" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl overflow-hidden">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50/80 via-white to-blue-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 py-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="relative flex-1">
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <Input
                                    type="text"
                                    placeholder="ابحث بالاسم، الدرجة، رقم الشرطة، المحافظة..."
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    className="h-12 text-base pr-10 pl-10 rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 focus:bg-white dark:focus:bg-slate-700 transition-colors shadow-sm"
                                />
                                {inputValue && (
                                    <button
                                        type="button"
                                        onClick={() => { setInputValue(''); setSearch(''); }}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-red-100 dark:bg-slate-600 dark:hover:bg-red-900/50 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 flex items-center justify-center transition-all"
                                        title="مسح البحث"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm ml-2">
                                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap px-1">نطاق الطباعة:</span>
                                    <Input
                                        type="text"
                                        placeholder="مثال: 1-5, 8, 11-13"
                                        className="h-8 w-44 text-center text-xs font-bold bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-blue-500 transition-all px-2"
                                        value={printRange}
                                        onChange={(e) => setPrintRange(e.target.value)}
                                    />
                                </div>

                                <Button
                                    variant={showFilter ? 'default' : 'outline'}
                                    onClick={() => setShowFilter(!showFilter)}
                                    className="gap-2 h-11 px-6 rounded-xl shadow-sm transition-all"
                                >
                                    <Filter className="w-4 h-4" />
                                    فلاتر البحث
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={resetFilters}
                                    className="gap-2 h-11 px-6 rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-200 shadow-sm transition-all"
                                >
                                    <FilterX className="w-4 h-4" />
                                    تفريغ
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handlePrint}
                                    className="gap-2 h-11 px-6 rounded-xl hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 shadow-sm transition-all text-slate-700 dark:text-slate-300"
                                >
                                    <Printer className="w-4 h-4" />
                                    طباعة
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {showFilter && (
                            <div className="p-6 bg-slate-50/50 dark:bg-slate-900/10 space-y-4 border-b border-slate-100 dark:border-slate-800">
                                <FilterBuilder filters={filters} />

                                <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-4 border-t border-slate-200/60 dark:border-slate-700/60">

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeWeaponsBan"
                                            checked={excludeWeaponsBan}
                                            onCheckedChange={setExcludeWeaponsBan}
                                        />
                                        <Label htmlFor="excludeWeaponsBan" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            استبعاد منع السلاح
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeMedicalDecisions"
                                            checked={excludeMedicalDecisions}
                                            onCheckedChange={setExcludeMedicalDecisions}
                                        />
                                        <Label htmlFor="excludeMedicalDecisions" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            استبعاد القرارات الطبية
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeSuspended"
                                            checked={excludeSuspended}
                                            onCheckedChange={setExcludeSuspended}
                                        />
                                        <Label htmlFor="excludeSuspended" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            استبعاد الموقوفين
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeAbsent"
                                            checked={excludeAbsent}
                                            onCheckedChange={setExcludeAbsent}
                                        />
                                        <Label htmlFor="excludeAbsent" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            استبعاد المنقطعين
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludePeacekeeping"
                                            checked={excludePeacekeeping}
                                            onCheckedChange={setExcludePeacekeeping}
                                        />
                                        <Label htmlFor="excludePeacekeeping" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            استبعاد حفظ السلام
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeUniversityEnrollment"
                                            checked={excludeUniversityEnrollment}
                                            onCheckedChange={setExcludeUniversityEnrollment}
                                        />
                                        <Label htmlFor="excludeUniversityEnrollment" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            جامعات ومعاهد
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeForeignMinistry"
                                            checked={excludeForeignMinistry}
                                            onCheckedChange={setExcludeForeignMinistry}
                                        />
                                        <Label htmlFor="excludeForeignMinistry" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            إعارة الخارجية
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeSecretObservation"
                                            checked={excludeSecretObservation}
                                            onCheckedChange={setExcludeSecretObservation}
                                        />
                                        <Label htmlFor="excludeSecretObservation" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            الملاحظة السرية
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeJudicialAndReserve"
                                            checked={excludeJudicialAndReserve}
                                            onCheckedChange={setExcludeJudicialAndReserve}
                                        />
                                        <Label htmlFor="excludeJudicialAndReserve" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            المتابعة القضائية والمحالين للإحتياط
                                        </Label>
                                    </div>


                                </div>
                            </div>
                        )}
                        <div className="p-6">
                            <CustomDataTable
                                ref={tableRef}
                                columns={columns}
                                ajax={ajaxConfig}
                                options={{
                                    processing: true,
                                    serverSide: true,
                                    scrollX: true,
                                    searching: false,
                                    layout: {
                                        topStart: 'buttons'
                                    },
                                    buttons: [
                                        'excel',
                                        'print',
                                        'colvis'
                                    ],
                                    drawCallback: function () {
                                        const termsToHighlight = [
                                            filtersRef.current.search,
                                        ].filter(t => t && t.trim().length > 0) as string[];

                                        const wrapper = (this as any).api?.().table?.().container?.();
                                        const tbody = wrapper
                                            ? (wrapper as HTMLElement).querySelector('tbody')
                                            : document.querySelector('.dataTables_wrapper tbody');

                                        if (!tbody || termsToHighlight.length === 0) return;

                                        const expandedTerms = new Set<string>();
                                        termsToHighlight.forEach(term => {
                                            const t = term.trim();
                                            expandedTerms.add(t);
                                            const arabicTerm = toArabicNumerals(t);
                                            if (arabicTerm !== t) {
                                                expandedTerms.add(arabicTerm);
                                            }
                                        });

                                        const escapedTerms = Array.from(expandedTerms).map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
                                        const regex = new RegExp(`(${escapedTerms.join('|')})`, 'gi');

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
            </div>
        </DashboardLayout>
    );
}
