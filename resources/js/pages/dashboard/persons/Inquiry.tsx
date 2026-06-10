import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
import { Search, Filter, Download, User, Calendar, Briefcase, GraduationCap, Building2, X, FilterX, FileSearch, Shield, Loader2, Printer, CheckSquare, Square } from 'lucide-react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';


const SELECTION_STORAGE_KEY = 'inquiry_selected_records';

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
    const [excludeMonthlyInstallments, setExcludeMonthlyInstallments] = useRemember<boolean>(false, 'inquiry-exclude-monthly-installments');
    const [secretReportEvals, setSecretReportEvals] = useRemember<any[]>([], 'inquiry-secret-report-evals');
    const [secretReportYears, setSecretReportYears] = useRemember<any[]>([], 'inquiry-secret-report-years');

    // Print range
    // Selection for print (Range string like "1-5, 8")
    const [printRange, setPrintRange] = useRemember<string>('', 'inquiry-print-range');

    // Selection mode (checkbox)
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedRows, setSelectedRows] = useState<Map<string, any>>(new Map());
    const selectionModeRef = useRef(false);
    const selectedRowsRef = useRef<Map<string, any>>(new Map());

    // Print title dialog
    const [showPrintDialog, setShowPrintDialog] = useState(false);
    const [printTitle, setPrintTitle] = useState('');
    const printTitleInputRef = useRef<HTMLInputElement>(null);

    // Column selection for print
    const currentYear = new Date().getFullYear();
    const year1 = currentYear - 1; // e.g. 2025
    const year2 = currentYear - 2; // e.g. 2024
    const year3 = currentYear - 3; // e.g. 2023

    const ALL_PRINT_COLUMNS = [
        { key: 'name', label: 'الاسم', defaultOn: true },
        { key: 'rank_title', label: 'الدرجة', defaultOn: true },
        { key: 'police_number', label: 'رقم الشرطة', defaultOn: true },
        { key: 'sub_department_name', label: 'الجهة', defaultOn: true },
        { key: 'governate_name', label: 'المحافظة', defaultOn: true },
        { key: 'phone1', label: 'رقم التليفون', defaultOn: false },
        { key: 'assigned_work', label: 'العمل المسند', defaultOn: false },
        { key: 'birth_date', label: 'تاريخ الميلاد', defaultOn: false },
        { key: 'age', label: 'العمر', defaultOn: false },
        { key: 'hire_date', label: 'تاريخ التعيين', defaultOn: false },
        { key: 'service_duration', label: 'مدة الخدمة', defaultOn: false },
        { key: 'secret_report_y1', label: ` ${toArabicNumerals(year1)}`, defaultOn: false },
        { key: 'secret_report_y2', label: ` ${toArabicNumerals(year2)}`, defaultOn: false },
        { key: 'secret_report_y3', label: ` ${toArabicNumerals(year3)}`, defaultOn: false },
    ] as const;
    const [selectedPrintCols, setSelectedPrintCols] = useState<Set<string>>(
        () => new Set(ALL_PRINT_COLUMNS.filter(c => c.defaultOn).map(c => c.key))
    );
    const togglePrintCol = (key: string) => {
        setSelectedPrintCols(prev => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    };

    // Keep refs in sync
    useEffect(() => { selectionModeRef.current = selectionMode; }, [selectionMode]);
    useEffect(() => { selectedRowsRef.current = selectedRows; }, [selectedRows]);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(SELECTION_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                const map = new Map<string, any>(Object.entries(parsed));
                if (map.size > 0) {
                    setSelectedRows(map);
                    setSelectionMode(true);
                }
            }
        } catch { }
    }, []);

    // Save to localStorage whenever selectedRows changes
    useEffect(() => {
        if (selectedRows.size > 0) {
            const obj: Record<string, any> = {};
            selectedRows.forEach((val, key) => { obj[key] = val; });
            localStorage.setItem(SELECTION_STORAGE_KEY, JSON.stringify(obj));
        } else {
            localStorage.removeItem(SELECTION_STORAGE_KEY);
        }
    }, [selectedRows]);

    // Clear localStorage when leaving this page
    useEffect(() => {
        const removeHandler = router.on('before', () => {
            localStorage.removeItem(SELECTION_STORAGE_KEY);
        });
        return () => removeHandler();
    }, []);

    const toggleRowSelection = useCallback((id: string, rowData: any) => {
        setSelectedRows(prev => {
            const next = new Map(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.set(id, rowData);
            }
            return next;
        });
    }, []);

    const clearSelection = useCallback(() => {
        setSelectedRows(new Map());
    }, []);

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
        exclude_monthly_installments: excludeMonthlyInstallments,
        secret_report_evals: secretReportEvals,
        secret_report_years: secretReportYears,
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
            exclude_monthly_installments: excludeMonthlyInstallments,
            secret_report_evals: secretReportEvals,
            secret_report_years: secretReportYears,
            print_range: printRange,
        };
    }, [search, rankIds, rankCategoryId, age, serviceRange, governorateId, religion, targetDate, excludeWeaponsBan, excludeMedicalDecisions, excludeSuspended, excludeAbsent, excludePeacekeeping, excludeUniversityEnrollment, excludeForeignMinistry, excludeJudicialAndReserve, excludeSecretObservation, excludeMonthlyInstallments, secretReportEvals, secretReportYears, printRange]);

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
        {
            label: `تقدير التقرير السري`,
            name: 'secret_report_years',
            type: 'select',
            placeholder: 'اختر السنة...',
            isMulti: true,
            options: [
                { value: String(currentYear - 1), label: toArabicNumerals(currentYear - 1) },
                { value: String(currentYear - 2), label: toArabicNumerals(currentYear - 2) },
                { value: String(currentYear - 3), label: toArabicNumerals(currentYear - 3) },
            ],
            value: secretReportYears,
            onChange: (val: any) => setSecretReportYears(val),
        },
        {
            label: `التقديرات`,
            name: 'secret_report_evals',
            type: 'select',
            placeholder: 'اختر التقديرات...',
            isMulti: true,
            options: [
                { value: 'ممتاز', label: 'ممتاز' },
                { value: 'جيد', label: 'جيد' },
                { value: 'متوسط', label: 'متوسط' },
                { value: 'دون المتوسط', label: 'دون المتوسط' },
                { value: 'ضعيف', label: 'ضعيف' },
            ],
            value: secretReportEvals,
            onChange: (val: any) => setSecretReportEvals(val),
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
        setExcludeMonthlyInstallments(false);
        setSecretReportEvals([]);
        setSecretReportYears([]);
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
    }, [search, rankIds, rankCategoryId, age, targetDate, serviceRange, governorateId, religion, excludeWeaponsBan, excludeMedicalDecisions, excludeSuspended, excludeAbsent, excludePeacekeeping, excludeUniversityEnrollment, excludeForeignMinistry, excludeJudicialAndReserve, excludeSecretObservation, excludeMonthlyInstallments, secretReportEvals, secretReportYears]);

    const ajaxConfig = useMemo(() => ({
        url: '/api/personnel/inquiry-data',
        type: 'GET',
        data: (d: any) => {
            const currentRanks = filtersRef.current.rank_ids;
            d.rank_ids = Array.isArray(currentRanks) ? currentRanks.map((o: any) => typeof o === 'object' ? o.value : o).filter(Boolean).join(',') : (typeof currentRanks === 'object' && currentRanks !== null ? currentRanks.value : currentRanks) || '';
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
            d.exclude_monthly_installments = filtersRef.current.exclude_monthly_installments;
            // Secret report evals filter (multi-select on selected year)
            const srEvals = filtersRef.current.secret_report_evals;
            d.secret_report_evals = Array.isArray(srEvals)
                ? srEvals.map((o: any) => typeof o === 'object' ? o.value : o).filter(Boolean).join(',')
                : '';
            d.secret_report_years = Array.isArray((filtersRef.current as any).secret_report_years)
                ? (filtersRef.current as any).secret_report_years.map((o: any) => typeof o === 'object' ? o.value : o).filter(Boolean).join(',')
                : '';
            d.search = { value: filtersRef.current.search, regex: false };
            return d;
        }
    }), []);

    const columns = useMemo(() => [
        {
            title: '<span class="select-col-header">☑</span>',
            data: 'id',
            className: 'text-center w-10 select-col checkbox-column no-print no-export',
            render: (id: any, _t: any, row: any) => {
                const isSelected = selectedRowsRef.current.has(String(id));
                const rowJson = JSON.stringify(row).replace(/"/g, '&quot;');
                return `<input
                    type="checkbox"
                    class="inquiry-row-checkbox w-4 h-4 rounded accent-blue-600 cursor-pointer"
                    data-id="${id}"
                    data-row="${rowJson}"
                    ${isSelected ? 'checked' : ''}
                />`;
            },
            searchable: false,
            orderable: false,
        },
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
            searchable: false,
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            render: (d: any) => toArabicNumerals(d),
            className: 'text-center',
            searchable: false,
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
        {
            title: `${toArabicNumerals(year1)}`,
            data: 'secret_report_year1_eval',
            name: 'secret_report_year1_eval',
            render: (d: any) => d
                ? `<span class="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">${d}</span>`
                : `<span class="text-slate-300 text-xs">-</span>`,
            className: 'text-center',
            searchable: false,
            orderable: true,
        },
        {
            title: `${toArabicNumerals(year2)}`,
            data: 'secret_report_year2_eval',
            name: 'secret_report_year2_eval',
            render: (d: any) => d
                ? `<span class="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">${d}</span>`
                : `<span class="text-slate-300 text-xs">-</span>`,
            className: 'text-center',
            searchable: false,
            orderable: true,
        }, {
            title: `${toArabicNumerals(year3)}`,
            data: 'secret_report_year3_eval',
            name: 'secret_report_year3_eval',
            render: (d: any) => d
                ? `<span class="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">${d}</span>`
                : `<span class="text-slate-300 text-xs">-</span>`,
            className: 'text-center',
            searchable: false,
            orderable: true,
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
    ], []);

    // Handle clicks for the "view" action and checkbox
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Checkbox click
            const checkbox = target.closest('.inquiry-row-checkbox') as HTMLInputElement | null;
            if (checkbox) {
                if (!selectionModeRef.current) return; // ignore if selection mode is off
                const id = checkbox.getAttribute('data-id');
                const rowRaw = checkbox.getAttribute('data-row');
                if (id) {
                    try {
                        const rowData = rowRaw ? JSON.parse(rowRaw.replace(/&quot;/g, '"')) : {};
                        toggleRowSelection(id, rowData);
                    } catch {
                        toggleRowSelection(id, {});
                    }
                }
                return;
            }

            // View click
            const viewBtn = target.closest('[data-action="view"]');
            if (viewBtn) {
                const id = viewBtn.getAttribute('data-id');
                if (id) router.visit(`/personnel/view/${id}`);
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [toggleRowSelection]);

    // Show/hide checkbox column (index 0) based on selectionMode
    useEffect(() => {
        const tryToggle = () => {
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (!api) return;
            try {
                api.column(0).visible(selectionMode);
            } catch { }
        };
        // Try immediately and after a short delay (in case table isn't ready)
        tryToggle();
        const t = setTimeout(tryToggle, 300);
        return () => clearTimeout(t);
    }, [selectionMode]);

    // Sync checkboxes after table redraws
    useEffect(() => {
        const syncCheckboxes = () => {
            document.querySelectorAll('.inquiry-row-checkbox').forEach((el) => {
                const cb = el as HTMLInputElement;
                const id = cb.getAttribute('data-id');
                if (id) {
                    cb.checked = selectedRowsRef.current.has(id);
                }
            });
            // Also hide/show column header
            const col = document.querySelector('th.select-col, th:has(.select-col-header)');
            if (col) {
                (col as HTMLElement).style.display = selectionMode ? '' : 'none';
            }
        };
        // Sync on every state change
        const timeout = setTimeout(syncCheckboxes, 100);
        return () => clearTimeout(timeout);
    }, [selectedRows, selectionMode]);
    const handlePrint = async (title: string) => {
        // Build ordered list of columns to render
        const activeCols = ALL_PRINT_COLUMNS.filter(c => selectedPrintCols.has(c.key));
        try {
            // ── MODE 1: Selection mode ON → use stored row data directly (no API needed) ──
            if (selectionMode && selectedRows.size > 0) {
                // Read directly from localStorage to get the latest stored data
                let storedData: any[] = [];
                try {
                    const raw = localStorage.getItem(SELECTION_STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        storedData = Object.values(parsed);
                    }
                } catch {
                    storedData = Array.from(selectedRows.values());
                }
                if (storedData.length === 0) storedData = Array.from(selectedRows.values());

                if (storedData.length === 0) {
                    toast.error('لا توجد سجلات محددة للطباعة.');
                    return;
                }

                const printWindow = window.open('', '_blank');
                if (!printWindow) return;

                const buildCell = (p: any, key: string) => {
                    switch (key) {
                        case 'name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px;white-space:nowrap">${p.name || '-'}${p.is_transferred ? '<div style="font-size:10px;color:#dc2626;margin-top:2px">(منقول خارجياً)</div>' : ''}</td>`;
                        case 'rank_title': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.rank_title || '-'}</td>`;
                        case 'police_number': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.police_number || '-')}</td>`;
                        case 'sub_department_name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px;font-family:'Arial'">${p.sub_department_name || '-'}</td>`;
                        case 'governate_name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.governate_name || '-'}</td>`;
                        case 'phone1': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.phone1 || '-')}</td>`;
                        case 'assigned_work': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.assigned_work || '-'}</td>`;
                        case 'birth_date': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${formatDateArabic(p.birth_date)}</td>`;
                        case 'age': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.age)} سنة</td>`;
                        case 'hire_date': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${formatDateArabic(p.hire_date)}</td>`;
                        case 'service_duration': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.service_duration)} سنة</td>`;
                        case 'secret_report_y1': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year1_eval || '-'}</td>`;
                        case 'secret_report_y2': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year2_eval || '-'}</td>`;
                        case 'secret_report_y3': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year3_eval || '-'}</td>`;
                        default: return '';
                    }
                };

                const selRows = storedData.map((p: any, index: number) => {
                    const seqIndex = index + 1;
                    const cells = activeCols.map(c => buildCell(p, c.key)).join('');
                    return `<tr><td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(seqIndex)}</td>${cells}</tr>`;
                }).join('');

                printWindow.document.write(`
                    <html dir="rtl"><head><title>تقرير الإستعلامات</title>
                    <style>
                        @page{size:landscape;margin:10mm}
                        @media print{.no-print{display:none!important}}
                        body{font-family:'Arial',sans-serif;padding:10px;background:white}
                        table{width:100%;border-collapse:collapse;border:2px solid #000}
                        th{border:1px solid #000;background:#f8fafc;padding:8px;font-weight:bold;font-size:15px;text-align:center}
                        td{border:1px solid #000;padding:6px}
                        h2{text-align:center;margin-bottom:20px;font-size:20px;font-weight:900}
                        .no-print-btn{position:fixed;top:20px;left:20px;padding:10px 20px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:bold;z-index:9999}
                    </style></head><body>
                    <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                    <h2>${title || 'كشف بيانات الاستعلام'}</h2>

                    <table><thead><tr>
                        <th style="width:30px">م</th>${activeCols.map(c => `<th>${c.label}</th>`).join('')}
                    </tr></thead><tbody>${selRows}</tbody></table>
                    </body></html>
                `);
                printWindow.document.close();
                printWindow.focus();
                setTimeout(() => { printWindow.print(); }, 500);
                return;
            }

            // ── MODE 2: Normal mode → fetch all from API then apply range filter ──
            const api = tableRef.current?.getApi?.() || tableRef.current?.dt?.() || tableRef.current?.api?.();
            if (!api) {
                toast.error('لم يتم تحميل البيانات بعد.');
                return;
            }

            const dtParams = api.ajax.params() || {};
            const printParams = { ...dtParams, length: -1, start: 0 };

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
            const response = await fetch(`/api/personnel/inquiry-data?${queryString}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            const json = await response.json();
            const rawData = json.data || [];

            let data = rawData;
            if (printRange.trim()) {
                const selectedIndices = new Set<number>();
                const parts = printRange.split(/[,،]/);
                parts.forEach(part => {
                    const rangeMatch = part.match(/(\d+)\s*-\s*(\d+)/);
                    if (rangeMatch) {
                        const start = parseInt(rangeMatch[1]);
                        const end = parseInt(rangeMatch[2]);
                        for (let i = Math.min(start, end); i <= Math.max(start, end); i++) selectedIndices.add(i);
                    } else {
                        const single = parseInt(part.trim());
                        if (!isNaN(single)) selectedIndices.add(single);
                    }
                });
                if (selectedIndices.size > 0) {
                    data = rawData.filter((_: any, idx: number) => selectedIndices.has(idx + 1));
                }
            }

            if (data.length === 0) {
                toast.error('لا توجد بيانات للطباعة في النطاق المحدد.');
                return;
            }

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            const buildCell2 = (p: any, key: string) => {
                switch (key) {
                    case 'name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:15px;white-space:nowrap">${p.name || '-'}${p.is_transferred ? '<div style="font-size:10px;color:#dc2626;margin-top:2px">(منقول خارجياً)</div>' : ''}</td>`;
                    case 'rank_title': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.rank_title || '-'}</td>`;
                    case 'police_number': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.police_number || '-')}</td>`;
                    case 'sub_department_name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px;font-family:'Arial'">${p.sub_department_name || '-'}</td>`;
                    case 'governate_name': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.governate_name || '-'}</td>`;
                    case 'phone1': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.phone1 || '-')}</td>`;
                    case 'assigned_work': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.assigned_work || '-'}</td>`;
                    case 'birth_date': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${formatDateArabic(p.birth_date)}</td>`;
                    case 'age': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.age)} سنة</td>`;
                    case 'hire_date': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${formatDateArabic(p.hire_date)}</td>`;
                    case 'service_duration': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(p.service_duration)} سنة</td>`;
                    case 'secret_report_y1': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year1_eval || '-'}</td>`;
                    case 'secret_report_y2': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year2_eval || '-'}</td>`;
                    case 'secret_report_y3': return `<td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${p.secret_report_year3_eval || '-'}</td>`;
                    default: return '';
                }
            };

            const tableRows = data.map((p: any, index: number) => {
                const seqIndex = index + 1;
                const cells = activeCols.map(c => buildCell2(p, c.key)).join('');
                return `<tr><td style="border:1px solid #000;padding:4px;text-align:center;font-weight:bold;font-size:13px">${toArabicNumerals(seqIndex)}</td>${cells}</tr>`;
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
                    <h2>${title || 'كشف بيانات الاستعلام'}</h2>

                    <table>
                        <thead>
                            <tr>
                                <th style="width:30px">م</th>
                                ${activeCols.map(c => `<th>${c.label}</th>`).join('')}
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

    const handlePrintRequest = () => {
        setPrintTitle('');
        setShowPrintDialog(true);
        setTimeout(() => printTitleInputRef.current?.focus(), 100);
    };

    return (
        <DashboardLayout>
            {/* ── Print Dialog (Title + Column Selection) ── */}
            <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
                <DialogContent className="max-w-lg" dir="rtl">
                    <DialogHeader>
                        <DialogTitle className="text-right flex items-center gap-2 text-lg font-bold">
                            <Printer className="w-5 h-5 text-blue-600" />
                            إعدادات الطباعة
                        </DialogTitle>
                        <DialogDescription className="text-right text-sm text-slate-500">
                            اختر عنوان الكشف والأعمدة التي تريد طباعتها
                        </DialogDescription>
                    </DialogHeader>

                    {/* Title input */}
                    <div className="space-y-1">
                        <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">عنوان الكشف</Label>
                        <Input
                            ref={printTitleInputRef}
                            dir="rtl"
                            type="text"
                            placeholder="مثال: كشف بأسماء الأفراد المؤهلين..."
                            value={printTitle}
                            onChange={(e) => setPrintTitle(e.target.value)}
                            className="h-11 text-base rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setShowPrintDialog(false);
                                    handlePrint(printTitle);
                                }
                            }}
                        />
                    </div>

                    {/* Column selection */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">الأعمدة المطلوب طباعتها</Label>
                            <div className="flex gap-2 text-xs">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPrintCols(new Set(ALL_PRINT_COLUMNS.map(c => c.key)))}
                                    className="text-blue-600 hover:underline font-bold"
                                >
                                    تحديد الكل
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedPrintCols(new Set())}
                                    className="text-red-500 hover:underline font-bold"
                                >
                                    إلغاء الكل
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900/30 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                            {ALL_PRINT_COLUMNS.map(col => (
                                <label
                                    key={col.key}
                                    className={`flex items-center gap-2.5 p-2.5 rounded-lg cursor-pointer transition-colors select-none ${selectedPrintCols.has(col.key)
                                        ? 'bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800'
                                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-200'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedPrintCols.has(col.key)}
                                        onChange={() => togglePrintCol(col.key)}
                                        className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                                    />
                                    <span className={`text-sm font-bold ${selectedPrintCols.has(col.key) ? 'text-blue-700 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                                        }`}>
                                        {col.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {selectedPrintCols.size === 0 && (
                            <p className="text-xs text-red-500 font-bold text-center">⚠️ يجب اختيار عمود واحد على الأقل</p>
                        )}
                    </div>

                    <DialogFooter className="flex gap-2 flex-row-reverse sm:flex-row-reverse">
                        <Button
                            variant="outline"
                            onClick={() => setShowPrintDialog(false)}
                            className="flex-1"
                        >
                            إلغاء
                        </Button>
                        <Button
                            disabled={selectedPrintCols.size === 0}
                            onClick={() => {
                                setShowPrintDialog(false);
                                handlePrint(printTitle);
                            }}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white gap-2 disabled:opacity-50"
                        >
                            <Printer className="w-4 h-4" />
                            طباعة
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="صفحة الاستعلامات"
                    description="استعلام متقدم عن بيانات الأفراد بالقوات"
                    pageInfo={{
                        title: 'الاستعلام المتقدم عن الأفراد',
                        description: 'تتيح لك هذه الصفحة البحث الشامل والمتقدم عن أي فرد بالقوة باستخدام فلاتر دقيقة وتصدير النتائج مباشرة.',
                        sections: [
                            {
                                title: 'البحث السريع والفلاتر',
                                items: [
                                    'شريط البحث: يمكنك البحث السريع برقم الشرطة أو الاسم أو جزء منه.',
                                    'الفلاتر المتقدمة: استخدم زر "فلاتر البحث" لتضييق نطاق النتائج حسب الفئة، المحافظة، العمر، مدة الخدمة، والتقديرات السرية.',
                                    'الاستبعادات: تتيح لك الأزرار السفلية في الفلاتر استبعاد فئات معينة كالموقوفين، الممنوعين من السلاح، والمحالين للاحتياط.'
                                ]
                            },
                            {
                                title: 'خيارات الطباعة والتحديد',
                                items: [
                                    'تحديد السجلات: قم بتفعيل "وضع التحديد" لاختيار أفراد معينين فقط للطباعة، وسيظهر لك عداد بعدد السجلات المحددة.',
                                    'نطاق الطباعة: في حال عدم تفعيل وضع التحديد، يمكنك كتابة نطاق الطباعة مباشرة (مثل 1-10) لطباعة صفوف معينة من النتائج.',
                                    'إعدادات الطباعة: عند الضغط على "طباعة"، يمكنك كتابة عنوان الكشف وتحديد الأعمدة المطلوبة بالتحديد.'
                                ]
                            }
                        ],
                        tips: [
                            'انقر على اسم الفرد في جدول النتائج للانتقال الفوري إلى صفحته الشخصية والاطلاع على كافة بياناته وسجلاته.'
                        ]
                    }}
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
                                {/* Selection mode switch */}
                                <div className="relative flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                    {selectionMode && selectedRows.size > 0 && (
                                        <div className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-slate-800 animate-in zoom-in duration-200 z-20">
                                            {toArabicNumerals(selectedRows.size)}
                                        </div>
                                    )}
                                    <Switch
                                        id="selectionModeSwitch"
                                        checked={selectionMode}
                                        onCheckedChange={(val) => {
                                            setSelectionMode(val);
                                            if (!val) clearSelection();
                                        }}
                                    />
                                    <Label htmlFor="selectionModeSwitch" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap cursor-pointer">
                                        {selectionMode ? 'تفعيل التحديد' : 'وضع التحديد'}
                                    </Label>
                                    {selectionMode && selectedRows.size > 0 && (
                                        <button
                                            type="button"
                                            onClick={clearSelection}
                                            className="w-5 h-5 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 text-red-500 transition-all mr-1"
                                            title="مسح التحديد"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>

                                {/* Manual print range (shown only if selection mode is off) */}
                                {!selectionMode && (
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
                                )}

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
                                    onClick={handlePrintRequest}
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

                                    <div className="flex items-center gap-3 group">
                                        <Switch
                                            id="excludeMonthlyInstallments"
                                            checked={excludeMonthlyInstallments}
                                            onCheckedChange={setExcludeMonthlyInstallments}
                                        />
                                        <Label htmlFor="excludeMonthlyInstallments" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer group-hover:text-blue-600 transition-colors">
                                            القروض والأقساط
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
                                search={search}
                                options={{
                                    processing: true,
                                    serverSide: true,
                                    scrollX: true,
                                    searching: false,
                                    columnDefs: [
                                        // Hide checkbox column (index 0) by default
                                        { targets: 0, visible: false },
                                    ],
                                    layout: {
                                        topStart: 'buttons'
                                    },
                                    buttons: [
                                        'excel',
                                        'print',
                                        'colvis'
                                    ],
                                    drawCallback: function () {
                                        // --- Sync checkboxes after every draw ---
                                        setTimeout(() => {
                                            document.querySelectorAll('.inquiry-row-checkbox').forEach((el) => {
                                                const cb = el as HTMLInputElement;
                                                const id = cb.getAttribute('data-id');
                                                if (id) cb.checked = selectedRowsRef.current.has(id);
                                            });
                                        }, 0);
                                    },
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ── Floating Selection Bar (Overflow UI) ── */}
            {selectionMode && selectedRows.size > 0 && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-8 duration-500">
                    <div className="bg-slate-900/90 dark:bg-blue-950/90 backdrop-blur-xl text-white px-8 py-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center gap-8 border border-white/10">
                        <div className="flex flex-col border-l border-white/10 pl-8">
                            <span className="text-[11px] text-blue-200/70 font-bold mb-0.5">إجمالي المحددين</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-blue-400 leading-none">{toArabicNumerals(selectedRows.size)}</span>
                                <span className="text-sm font-bold text-slate-400">سجل</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                onClick={handlePrintRequest}
                                className="bg-blue-600 hover:bg-blue-500 text-white h-12 px-8 rounded-2xl font-black shadow-lg shadow-blue-900/20 gap-3 border-t border-white/20 transition-all active:scale-95"
                            >
                                <Printer className="w-5 h-5" />
                                طباعة
                            </Button>

                            <button
                                onClick={clearSelection}
                                className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-all border border-white/5"
                                title="إلغاء التحديد"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
