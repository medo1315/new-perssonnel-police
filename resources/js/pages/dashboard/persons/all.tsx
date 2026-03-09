import { useState, useEffect, useRef } from 'react';
import AsyncSelect from 'react-select/async';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { router, usePage, useRemember } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomDataTable } from '@/components/ui/data-table';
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
import { UserPlus, Download, User, Filter, ShieldAlert, FileText, X, Loader2, FilterX } from 'lucide-react';
import { toast } from 'sonner';
import { useMemo } from 'react';
import { type SharedData } from '@/types';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';

import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import FilterBuilder, { FilterConfig } from '@/components/ui/filterBuilder';
import type { SelectOption } from '@/components/ui/react-select-wrapper';


import { usePermissions } from '@/hooks/usePermissions';

export default function PersonnelManagement() {
    const { can } = usePermissions();
    const { ranks = [], subdepartments = [], departments = [], governates = [], personnel_count } = usePage<SharedData>().props;

    // الحصول على معاملات URL
    const urlParams = new URLSearchParams(window.location.search);
    const departmentParam = urlParams.get('department');
    const rankParam = urlParams.get('rank');
    const subParam = urlParams.get('sub_department');
    const hasLicenseParam = urlParams.get('has_license');
    const teamTypeParam = urlParams.get('team_type');

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
    const [stats, setStats] = useState<{ total: number; stats: any[] } | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);
    const tableRef = useRef<any>(null);
    const [search, setSearch] = useRemember('', 'personnel-search');
    const [inputValue, setInputValue] = useState(search);
    const [showFilter, setShowFilter] = useRemember(false, 'personnel-show-filter');

    // Custom PDF Export Modal State
    const [customPdfOpen, setCustomPdfOpen] = useState(false);
    const [customPdfTitle, setCustomPdfTitle] = useState('');
    const [customPdfSheetName, setCustomPdfSheetName] = useState('');
    const [customPdfSelectedPersons, setCustomPdfSelectedPersons] = useState<any[]>([]);
    const [customPdfSubmitting, setCustomPdfSubmitting] = useState(false);

    // Filter states - initialize from URL params if available, and use remember to persist
    const [rankFilter, setRankFilter] = useRemember<string>(rankParam || '', 'perons-rank-filter');
    const [subDepartmentFilter, setSubDepartmentFilter] = useRemember<string>(subParam || '', 'perons-sub-filter');
    const [DepartmentFilter, setDepartmentFilter] = useRemember<string>(departmentParam || '', 'perons-dept-filter');
    const [governorateFilter, setGovernorateFilter] = useRemember<string>('', 'perons-gov-filter');
    const [statusFilter, setStatusFilter] = useRemember<string>('', 'personnel-status-filter');
    const [nameFilter, setNameFilter] = useRemember<string>('', 'personnel-name-filter');
    const [policeNumberFilter, setPoliceNumberFilter] = useRemember<string>('', 'personnel-police-number-filter');

    const exportByRankRef = useRef(false);

    // Use ref to store current filter values for ajax data function
    const filtersRef = useRef<{
        rank: string;
        sub_department: string;
        department: string;
        governorate: string;
        team_type: string;
        search: string;
        status: string;
        name: string;
        police_number: string;
    }>({
        rank: rankParam || '',
        sub_department: subParam || '',
        department: departmentParam || '',
        governorate: '',
        team_type: teamTypeParam || '',
        search: '',
        status: '',
        name: '',
        police_number: '',
    });

    // Update ref whenever filters change
    useEffect(() => {
        filtersRef.current = {
            rank: rankFilter,
            sub_department: subDepartmentFilter,
            department: DepartmentFilter,
            governorate: governorateFilter,
            team_type: teamTypeParam || '',
            search: search,
            status: statusFilter,
            name: nameFilter,
            police_number: policeNumberFilter,
        };
    }, [rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, search, statusFilter, nameFilter, policeNumberFilter]);

    // تحويل المصفوفات إلى options لـ react-select
    const rankOptions: SelectOption[] = useMemo(() => ranks.map(rank => ({ value: String(rank.id), label: rank.title })), [ranks]);
    const subDepartmentOptions: SelectOption[] = useMemo(() => subdepartments.map(subdept => ({ value: String(subdept.id), label: subdept.name })), [subdepartments]);
    const DepartmentOptions: SelectOption[] = useMemo(() => departments.map(dept => ({ value: String(dept.id), label: dept.name })), [departments]);
    const governorateOptions: SelectOption[] = useMemo(() => governates.map(gov => ({ value: String(gov.id), label: gov.governate_name })), [governates]);

    // Define filters configuration
    const filters: FilterConfig[] = useMemo(() => [
        {
            label: 'الاسم',
            name: 'name',
            type: 'text',
            placeholder: 'ابحث بالاسم...',
            value: nameFilter,
            onChange: setNameFilter,
        },
        {
            label: 'رقم الشرطة',
            name: 'police_number',
            type: 'text',
            placeholder: 'ابحث برقم الشرطة...',
            value: policeNumberFilter,
            onChange: setPoliceNumberFilter,
        },
        {
            label: 'الدرجة',
            name: 'rank',
            type: 'select',
            placeholder: 'الدرجة',
            options: rankOptions,
            value: rankFilter,
            onChange: setRankFilter,
        },
        {
            label: 'جهة العمل الأساسية',
            name: 'department',
            type: 'select',
            placeholder: 'اختر جهة العمل الأساسية',
            options: DepartmentOptions,
            value: DepartmentFilter,
            onChange: setDepartmentFilter,
        },
        {
            label: 'جهة العمل الفرعية',
            name: 'sub_department',
            type: 'select',
            placeholder: 'اختر جهة العمل الفرعية',
            options: subDepartmentOptions,
            value: subDepartmentFilter,
            onChange: setSubDepartmentFilter,
        },
        {
            label: 'المحافظة',
            name: 'governorate',
            type: 'select',
            placeholder: 'اختر المحافظة',
            options: governorateOptions,
            value: governorateFilter,
            onChange: setGovernorateFilter,
        },
    ], [rankOptions, subDepartmentOptions, DepartmentOptions, governorateOptions, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, nameFilter, policeNumberFilter]);

    // Sync inputValue with search when it changes (e.g. on mount/remember)
    useEffect(() => {
        if (search !== inputValue) {
            setInputValue(search);
        }
    }, [search]);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputValue !== search) {
                setSearch(inputValue);
            }
        }, 4000);
        return () => clearTimeout(timer);
    }, [inputValue]);

    // إعادة تحميل جدول البيانات عند تغيير البحث والفلاتر
    useEffect(() => {
        const timeOutId = setTimeout(() => {
            const api = tableRef.current?.getApi?.() ||
                tableRef.current?.dt?.() ||
                tableRef.current?.api?.();

            if (api) {
                try {
                    api.ajax.reload(null, false);
                } catch (error) {
                    console.error('Error reloading table:', error);
                }
            }
        }, 300); // Short delay to ensure filtersRef is updated

        return () => clearTimeout(timeOutId);
    }, [search, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, statusFilter, nameFilter, policeNumberFilter]);

    // إعادة تحميل الجدول عند تغيير عدد الأفراد (بعد الإضافة/الحذف)
    useEffect(() => {
        const api = tableRef.current?.getApi?.() ||
            tableRef.current?.dt?.() ||
            tableRef.current?.api?.();

        if (api) {
            try {
                api.ajax.reload(null, false);
            } catch (error) {
                console.error('Error reloading table:', error);
            }
        }
    }, [personnel_count]);

    const fetchStats = async () => {
        setLoadingStats(true);
        try {
            const params = new URLSearchParams();
            if (filtersRef.current.department) params.append('department_id', filtersRef.current.department);
            if (filtersRef.current.rank) params.append('rank_id', filtersRef.current.rank);
            if (filtersRef.current.sub_department) params.append('sub_department_id', filtersRef.current.sub_department);
            if (filtersRef.current.governorate) params.append('governorate_id', filtersRef.current.governorate);
            if (teamTypeParam) params.append('team_type', teamTypeParam);
            if (hasLicenseParam) params.append('has_license', hasLicenseParam);
            if (filtersRef.current.status) params.append('status', filtersRef.current.status);
            if (filtersRef.current.name) params.append('name', filtersRef.current.name);
            if (filtersRef.current.police_number) params.append('police_number', filtersRef.current.police_number);
            if (filtersRef.current.search) params.append('search[value]', filtersRef.current.search);

            const response = await fetch(`/personnel/stats?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            fetchStats();
        }, 500);
        return () => clearTimeout(timeOutId);
    }, [search, rankFilter, subDepartmentFilter, DepartmentFilter, governorateFilter, personnel_count]);


    // ربط الأحداث للأزرار في DataTable
    useEffect(() => {
        const handleClick = async (e: Event) => {
            const target = e.target as HTMLElement;
            const button = target.closest('.action-btn');
            const nameSpan = target.closest('[data-action="view-name"]');
            const statusBadge = target.closest('[data-action="view-status-ledger"]');

            // النقر على الاسم
            if (nameSpan) {
                const personId = nameSpan.getAttribute('data-person-id');
                if (personId) {
                    router.visit(`/personnel/view/${personId}`);
                }
                return;
            }

            // النقر على حالة الفرد (الذهاب للصفحة المناسبة)
            if (statusBadge) {
                const ledgerId = statusBadge.getAttribute('data-ledger-id');
                const targetUrl = statusBadge.getAttribute('data-target-url');
                const personId = statusBadge.getAttribute('data-person-id');

                if (!ledgerId && !targetUrl) return;

                // إذا كان هناك رابط مباشر من السيرفر استخدمه
                if (targetUrl) {
                    router.visit(targetUrl);
                    return;
                }

                // وإلا نبني الرابط بناءً على ledger_id
                if (ledgerId) {
                    // صفحة الانتداب
                    if (ledgerId === 'internal-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=internal-delegation-ledger');
                    } else if (ledgerId === 'external-delegation-ledger') {
                        router.visit(route('secondments.index') + '?tab=external-delegation-ledger');
                    } else if (ledgerId === 'foreign-ministry-secondment-ledger') {
                        router.visit(route('secondments.index') + '?tab=foreign-ministry-secondment-ledger');
                    }
                    // صفحة المأموريات
                    else if (ledgerId === 'internal-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=internal');
                    } else if (ledgerId === 'external-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=external');
                    } else if (ledgerId === 'peacekeeping-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=peacekeeping');
                    } else if (ledgerId === 'daily-mission-ledger') {
                        router.visit(route('missions.index') + '?tab=daily');
                    }
                    // صفحة الأجازات
                    else if (
                        ledgerId === 'annual-leave-ledger' ||
                        ledgerId === 'sick-leave-ledger' ||
                        ledgerId === 'emergency-leave-ledger' ||
                        ledgerId === 'special-leave-ledger'
                    ) {
                        router.visit(route('vacations.index'));
                    }
                    // صفحة الفرق والتدريب
                    else if (ledgerId === 'team' || ledgerId.includes('team') || ledgerId.includes('training')) {
                        router.visit(route('teams.index'));
                    }
                    // الدفاتر الأخرى
                    else {
                        router.visit(`/ledgers/${ledgerId}?person_id=${personId}`);
                    }
                }
                return;
            }

            // أزرار الإجراءات
            if (!button) return;

            const row = button.closest('[data-person-id]');
            if (!row) return;

            const personId = row.getAttribute('data-person-id');
            if (!personId) return;

            if (button.classList.contains('view-person-btn')) {
                router.visit(`/personnel/view/${personId}`);
            } else if (button.classList.contains('quick-edit-btn')) {
                // Navigate to quick edit page
                router.visit(`/personnel/edit/${personId}`);
            } else if (button.classList.contains('full-edit-btn')) {
                // Navigate to full edit page
                router.visit(`/personnel/edit/${personId}`);
            } else if (button.classList.contains('report-btn')) {
                // Navigate to report page
                router.visit(`/personnel/report/${personId}`);
            } else if (button.classList.contains('delete-person-btn')) {
                openDeleteDialog(personId);
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const handleExportPdf = (orderByRank: boolean = false) => {
        // Build query params from current filters
        const params = new URLSearchParams();

        if (rankFilter) params.append('rank_id', rankFilter);
        if (subDepartmentFilter) params.append('sub_department_id', subDepartmentFilter);
        if (DepartmentFilter) params.append('department_id', DepartmentFilter);
        if (governorateFilter) params.append('governorate_id', governorateFilter);
        if (teamTypeParam) params.append('team_type', teamTypeParam);
        if (statusFilter) params.append('status', statusFilter);
        if (nameFilter) params.append('name', nameFilter);
        if (policeNumberFilter) params.append('police_number', policeNumberFilter);
        if (search) params.append('search', search);
        if (orderByRank) params.append('order_by_rank', 'true');

        const queryString = params.toString();
        const url = queryString ? `/personnel/export-pdf?${queryString}` : '/personnel/export-pdf';

        router.visit(url);
    };

    // Custom PDF - loadOptions for AsyncSelect
    const loadPersonnelOptions = (inputValue: string, callback: (options: any[]) => void) => {
        if (!inputValue) {
            callback([]);
            return;
        }
        fetch(`/api/personnel?search=${encodeURIComponent(inputValue)}`)
            .then(response => response.json())
            .then((data: any) => {
                const options = (data.data || []).map((person: any) => ({
                    value: person.id,
                    label: `${person.name} - ${toArabicNumerals(person.police_number)}`,
                    person: person,
                }));
                callback(options);
            })
            .catch(() => callback([]));
    };

    // Custom PDF - Submit
    const handleCustomPdfSubmit = () => {
        if (customPdfSelectedPersons.length === 0) {
            toast.error('يجب اختيار فرد واحد على الأقل');
            return;
        }
        setCustomPdfSubmitting(true);
        router.post(route('personnel.export-custom-pdf'), {
            person_ids: customPdfSelectedPersons.map((p: any) => p.value),
            custom_title: customPdfTitle || 'قائمة الأفراد',
            sheet_name: customPdfSheetName || '',
        }, {
            onFinish: () => setCustomPdfSubmitting(false),
        });
    };

    // Reset custom PDF modal on close
    const resetCustomPdfModal = () => {
        setCustomPdfOpen(false);
        setCustomPdfTitle('');
        setCustomPdfSheetName('');
        setCustomPdfSelectedPersons([]);
    };

    const handleDelete = () => {
        if (selectedPersonnelId) {
            router.delete(route('personnel.destroy', selectedPersonnelId), {
                onSuccess: () => {
                    toast.success('تم حذف الفرد بنجاح');
                    setDeleteDialogOpen(false);
                    setSelectedPersonnelId(null);

                    // إعادة تحميل الجدول
                    if (tableRef.current) {
                        try {
                            const api = tableRef.current?.getApi?.() ||
                                tableRef.current?.dt?.() ||
                                tableRef.current?.api?.();

                            if (api && api.ajax?.reload) {
                                api.ajax.reload(null, false);
                            }
                        } catch (error) {
                            console.error('Error reloading table:', error);
                        }
                    }
                },
                onError: () => {
                    toast.error('حدث خطأ أثناء حذف الفرد');
                }
            });
        }
    };

    const openDeleteDialog = (id: string) => {
        setSelectedPersonnelId(id);
        setDeleteDialogOpen(true);
    };

    const tableColumns = useMemo(() => [
        {
            title: 'م',
            data: 'excel_m',
            name: 'excel_m',
            className: 'text-center font-bold w-12',
            render: (data: any) => toArabicNumerals(data),
            searchable: false,
            orderable: false,
        },
        {
            title: 'الاسم',
            data: 'name',
            className: 'min-w-[140px]',
            render: (_data: any, _type: any, row: any) => {
                return `
          <span class="font-bold text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">
            ${row.name}
          </span>
        `;
            },
            orderable: true,
            searchable: false,
        },
        {
            title: 'الدرجات',
            data: 'rank',
            className: 'min-w-[90px]',
            searchable: false,
            render: (data: any) => {
                return `<span class="text-blue-800 dark:text-blue-300 font-bold">${data}</span>`;
            },
            orderable: true,
        },
        {
            title: 'رقم الشرطة',
            data: 'police_number',
            className: 'min-w-[80px] font-semibold',
            searchable: false,
            render: (data: any) => {
                return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(data)}</span>`;
            },
            orderable: true,
        },
        {
            title: 'الجهة',
            data: 'sub_department',
            searchable: false,
            render: (data: any) => {
                return `<span class="text-slate-700 dark:text-white font-bold">${data || '-'}</span>`;
            },
            orderable: true,
            className: 'min-w-[120px]',
        },
        {
            title: 'العمر',
            data: 'birth_date',
            className: 'text-center min-w-[140px]',
            searchable: false,
            render: (_data: any, _type: any, row: any) => {
                if (!row.birth_date) return '<span class="text-slate-700 dark:text-white">-</span>';

                const birthDate = new Date(row.birth_date);
                const today = new Date();

                let years = today.getFullYear() - birthDate.getFullYear();
                let months = today.getMonth() - birthDate.getMonth();
                let days = today.getDate() - birthDate.getDate();

                if (days < 0) {
                    months--;
                    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
                    days += prevMonth.getDate();
                }

                if (months < 0) {
                    years--;
                    months += 12;
                }

                return `<span class="text-slate-700 dark:text-white font-bold">${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم</span>`;
            },
            orderable: true,
        },
        {
            title: 'تاريخ التعيين',
            data: 'hire_date',
            className: 'text-center min-w-[140px]',
            render: (_data: any, _type: any, row: any) => {
                if (!row.hire_date) return '<span class="text-slate-700 dark:text-white">-</span>';
                return `<span class="text-slate-700 dark:text-white font-bold">${formatDateArabic(row.hire_date)}</span>`;
            },
            searchable: false,
            orderable: true,
        },
        {
            title: 'الحالة',
            data: 'status',
            className: 'text-center min-w-[90px]',
            render: (data: any, _type: any, row: any) => {
                if (!data || !data.label) return '-';

                const colorMap: Record<string, string> = {
                    red: 'bg-red-600 text-white border-red-700 dark:bg-red-800 dark:text-red-100 dark:border-red-900',
                    amber: 'bg-amber-600 text-white border-amber-700 dark:bg-amber-800 dark:text-amber-100 dark:border-amber-900',
                    orange: 'bg-orange-600 text-white border-orange-700 dark:bg-orange-800 dark:text-orange-100 dark:border-orange-900',
                    blue: 'bg-blue-600 text-white border-blue-700 dark:bg-blue-800 dark:text-blue-100 dark:border-blue-900',
                    emerald: 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-800 dark:text-emerald-100 dark:border-emerald-900',
                    teal: 'bg-teal-600 text-white border-teal-700 dark:bg-teal-800 dark:text-teal-100 dark:border-teal-900',
                    cyan: 'bg-cyan-600 text-white border-cyan-700 dark:bg-cyan-800 dark:text-cyan-100 dark:border-cyan-900',
                    indigo: 'bg-indigo-600 text-white border-indigo-700 dark:bg-indigo-800 dark:text-indigo-100 dark:border-indigo-900',
                    violet: 'bg-violet-600 text-white border-violet-700 dark:bg-violet-800 dark:text-violet-100 dark:border-violet-900',
                    fuchsia: 'bg-fuchsia-600 text-white border-fuchsia-700 dark:bg-fuchsia-800 dark:text-fuchsia-100 dark:border-fuchsia-900',
                    purple: 'bg-purple-600 text-white border-purple-700 dark:bg-purple-800 dark:text-purple-100 dark:border-purple-900',
                    rose: 'bg-rose-600 text-white border-rose-700 dark:bg-rose-800 dark:text-rose-100 dark:border-rose-900',
                    slate: 'bg-slate-600 text-white border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-900',
                };

                const classes = colorMap[data.color] || colorMap.slate;
                const untilText = data.until ? ` <span class="mr-1 text-[0.85em]" dir="rtl">(حتى ${formatDateArabic(data.until)})</span>` : '';
                const cursorClass = (data.ledger_id || row.status_target_url) ? 'cursor-pointer hover:opacity-80 transition-opacity' : '';

                return `
            <span 
              class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${classes} shadow-sm whitespace-nowrap ${cursorClass}"
              ${(data.ledger_id || row.status_target_url) ? `data-action="view-status-ledger" data-ledger-id="${data.ledger_id || ''}" data-person-id="${row.id}" data-target-url="${row.status_target_url || ''}"` : ''}
            >
              <span class="w-1.5 h-1.5 rounded-full bg-white ml-2 animate-pulse"></span>
              ${data.label}${untilText}
            </span>
          `;
            },
            searchable: false,
            orderable: true,
        },
        {
            title: 'الإجراءات',
            data: 'id' as any,
            className: 'min-w-[130px] text-center',
            render: (_data: any, _type: any, row: any) => {
                const canView = can('view-personnel-details');
                const canEdit = can('edit-personnel');
                const canDelete = can('delete-personnel');

                if (!canView && !canEdit && !canDelete) return '';

                return `
          <div class="flex items-center justify-center gap-1" data-person-id="${row.id}">
            ${canView ? `
            <button class="action-btn view-person-btn px-2 py-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 transition-all shadow-sm hover:shadow-md" title="عرض">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
            </button>` : ''}
            ${canEdit ? `
            <button class="action-btn quick-edit-btn px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-600 hover:text-amber-700 border border-amber-300 hover:border-amber-300 transition-all shadow-sm hover:shadow-md" title="تعديل سريع">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
            </button>` : ''}
            ${canDelete ? `
            <button class="action-btn delete-person-btn px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 transition-all shadow-sm hover:shadow-md" title="حذف">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
            </button>` : ''}
          </div>
        `;
            },
            orderable: false,
            searchable: false,
            visible: can('view-personnel-details') || can('edit-personnel') || can('delete-personnel'),
        },
    ], [can]);

    const ajaxConfig = useMemo(() => ({
        url: route('persons.all'),
        type: 'GET',
        data: (d: any) => {
            d.department_id = departmentParam || filtersRef.current.department;
            d.rank_id = rankParam || filtersRef.current.rank;
            d.sub_department_id = subParam || filtersRef.current.sub_department;
            d.governorate_id = filtersRef.current.governorate;
            if (filtersRef.current.team_type) d.team_type = filtersRef.current.team_type;
            if (hasLicenseParam) d.has_license = hasLicenseParam;
            if (filtersRef.current.status) d.status = filtersRef.current.status;
            if (filtersRef.current.name) d.name = filtersRef.current.name;
            if (filtersRef.current.police_number) d.police_number = filtersRef.current.police_number;
            d.search = { value: filtersRef.current.search, regex: false };
            if (exportByRankRef.current) {
                d.order_by_rank = 'true';
            }
            return d;
        },
    }), [departmentParam, rankParam, subParam, teamTypeParam, hasLicenseParam]);

    if (!can('view-personnel')) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لعرض الأفراد</h2>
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
                    title="إدارة الأفراد"
                    description="عرض وتعديل وحذف بيانات الأفراد"
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl font-bold text-white drop-shadow-sm">إدارة الأفراد</h1>
                            <p className="text-base text-blue-100/90 dark:text-blue-200/90">عرض وتعديل وحذف بيانات الأفراد بسهولة وسرعة</p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg shadow-black/5">
                            <User className="w-10 h-10 text-white drop-shadow-sm" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl overflow-hidden">
                    <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50/80 via-white to-blue-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 py-4">
                        <CardTitle className="flex items-center justify-between flex-row-reverse gap-3">
                            {can('add-personnel') && (
                                <Button
                                    onClick={() => router.visit(rankFilter ? `${route('persons.add')}?rank=${rankFilter}` : route('persons.add'))}
                                    size="sm"
                                    className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 flex-row-reverse gap-2 px-5 h-10 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    <UserPlus className="w-4 h-4" />
                                    إضافة فرد
                                </Button>
                            )}
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-xl shadow-md shadow-blue-500/20">
                                    <User className="w-4 h-4" />
                                    <span className="font-bold text-sm">القوة</span>
                                    <div className="w-px h-4 bg-white/30" />
                                    <span className="font-black text-lg tabular-nums">{toArabicNumerals(personnel_count)}</span>
                                    <span className="text-xs text-blue-100 font-medium">فرد</span>
                                </div>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-5 px-5 pb-5">
                        {/* الإحصائيات الخاصة بالفلاتر */}
                        {stats && stats.stats.length > 0 && (
                            <div className="rounded-xl overflow-hidden">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-5 rounded-full bg-gradient-to-b from-blue-500 to-blue-600" />
                                        <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">
                                            إحصائية الأفراد المعروضين
                                        </h3>
                                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold tabular-nums">
                                            {toArabicNumerals(stats.total)}
                                        </span>
                                    </div>
                                    {loadingStats && (
                                        <div className="flex items-center gap-1.5 text-blue-500">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            <span className="text-[10px] font-medium">جاري التحديث</span>
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
                                    {stats.stats.map((stat, idx) => {
                                        const colorMap: Record<string, { bg: string; shadow: string }> = {
                                            red: { bg: 'bg-gradient-to-br from-red-500 to-red-600 text-white border-red-600/50 dark:from-red-700 dark:to-red-800 dark:border-red-700/50', shadow: 'shadow-red-500/20' },
                                            amber: { bg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-600/50 dark:from-amber-700 dark:to-amber-800 dark:border-amber-700/50', shadow: 'shadow-amber-500/20' },
                                            orange: { bg: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-600/50 dark:from-orange-700 dark:to-orange-800 dark:border-orange-700/50', shadow: 'shadow-orange-500/20' },
                                            blue: { bg: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600/50 dark:from-blue-700 dark:to-blue-800 dark:border-blue-700/50', shadow: 'shadow-blue-500/20' },
                                            emerald: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-600/50 dark:from-emerald-700 dark:to-emerald-800 dark:border-emerald-700/50', shadow: 'shadow-emerald-500/20' },
                                            teal: { bg: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-600/50 dark:from-teal-700 dark:to-teal-800 dark:border-teal-700/50', shadow: 'shadow-teal-500/20' },
                                            cyan: { bg: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-600/50 dark:from-cyan-700 dark:to-cyan-800 dark:border-cyan-700/50', shadow: 'shadow-cyan-500/20' },
                                            indigo: { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-indigo-600/50 dark:from-indigo-700 dark:to-indigo-800 dark:border-indigo-700/50', shadow: 'shadow-indigo-500/20' },
                                            violet: { bg: 'bg-gradient-to-br from-violet-500 to-violet-600 text-white border-violet-600/50 dark:from-violet-700 dark:to-violet-800 dark:border-violet-700/50', shadow: 'shadow-violet-500/20' },
                                            fuchsia: { bg: 'bg-gradient-to-br from-fuchsia-500 to-fuchsia-600 text-white border-fuchsia-600/50 dark:from-fuchsia-700 dark:to-fuchsia-800 dark:border-fuchsia-700/50', shadow: 'shadow-fuchsia-500/20' },
                                            purple: { bg: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-600/50 dark:from-purple-700 dark:to-purple-800 dark:border-purple-700/50', shadow: 'shadow-purple-500/20' },
                                            rose: { bg: 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-rose-600/50 dark:from-rose-700 dark:to-rose-800 dark:border-rose-700/50', shadow: 'shadow-rose-500/20' },
                                            slate: { bg: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white border-slate-600/50 dark:from-slate-700 dark:to-slate-800 dark:border-slate-700/50', shadow: 'shadow-slate-500/20' },
                                        };
                                        const colors = colorMap[stat.color] || colorMap.slate;
                                        const isSelected = statusFilter === stat.label;
                                        return (
                                            <div
                                                key={idx}
                                                onClick={() => setStatusFilter(isSelected ? '' : stat.label)}
                                                className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200 ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-[1.04] shadow-lg' : 'hover:scale-[1.03] hover:shadow-lg'} active:scale-[0.98]`}
                                            >
                                                {isSelected && (
                                                    <div className="absolute top-1 left-1">
                                                        <span className="flex h-2.5 w-2.5">
                                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                                        </span>
                                                    </div>
                                                )}
                                                <span className="font-bold text-sm whitespace-nowrap">{stat.label}</span>
                                                <span className="text-lg font-black bg-white/25 backdrop-blur-sm px-2.5 py-0.5 rounded-lg border border-white/20 shadow-inner min-w-[2rem] text-center tabular-nums">
                                                    {toArabicNumerals(stat.count)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* شريط البحث */}
                        <div className="space-y-3">
                            {/* Row 1: Search + Filter toggle */}
                            <div className="flex gap-3 items-center">
                                <div className="relative flex-1">
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                    <Input
                                        type="text"
                                        placeholder="ابحث بالاسم، الرتبة، رقم الشرطة، المحافظة..."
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
                                <Button
                                    onClick={() => setShowFilter(!showFilter)}
                                    className={`gap-2 h-12 px-4 rounded-xl whitespace-nowrap transition-all duration-200 shadow-sm ${showFilter
                                        ? 'bg-blue-700 hover:bg-blue-800 ring-2 ring-blue-300 dark:ring-blue-600 shadow-blue-500/20'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                        }`}
                                >
                                    <Filter className="w-4 h-4" />
                                    فلترة
                                </Button>
                            </div>

                            {/* Row 2: Export buttons */}
                            {can('export-data') && (
                                <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50/80 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">التصدير:</span>

                                    {/* Excel group */}
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-green-500/20 hover:shadow-md hover:shadow-green-500/30 transition-all duration-200"
                                            onClick={() => {
                                                const api = tableRef.current?.getApi?.();
                                                if (api) {
                                                    api.button('.buttons-excel').trigger();
                                                }
                                            }}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            إستخراج Excel
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-emerald-500/20 hover:shadow-md hover:shadow-emerald-500/30 transition-all duration-200"
                                            onClick={() => {
                                                const api = tableRef.current?.getApi?.();
                                                if (api) {
                                                    exportByRankRef.current = true;

                                                    api.one('draw.dt', function () {
                                                        api.button('.buttons-excel').trigger();
                                                        setTimeout(() => {
                                                            exportByRankRef.current = false;
                                                            api.ajax.reload(null, false);
                                                        }, 100000);
                                                    });

                                                    api.ajax.reload(null, false);
                                                }
                                            }}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            Excel بترتيب الدرجة
                                        </Button>
                                    </div>

                                    {/* Separator */}
                                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-600 mx-1" />

                                    {/* PDF group */}
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-red-500/20 hover:shadow-md hover:shadow-red-500/30 transition-all duration-200"
                                            onClick={() => handleExportPdf(false)}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            تصدير PDF
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-indigo-500/20 hover:shadow-md hover:shadow-indigo-500/30 transition-all duration-200"
                                            onClick={() => handleExportPdf(true)}
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            PDF بترتيب الدرجة
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 gap-1.5 h-9 text-xs font-bold whitespace-nowrap rounded-lg shadow-sm shadow-purple-500/20 hover:shadow-md hover:shadow-purple-500/30 transition-all duration-200"
                                            onClick={() => setCustomPdfOpen(true)}
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            PDF مخصص
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Active filters badges */}
                        {(statusFilter || rankFilter || subDepartmentFilter || DepartmentFilter || governorateFilter || nameFilter || policeNumberFilter) && (
                            <div className="flex flex-wrap items-center gap-2 p-3 bg-blue-50/60 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30 animate-in fade-in duration-200">
                                <div className="flex items-center gap-1.5 ml-2">
                                    <Filter className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">الفلاتر النشطة:</span>
                                </div>
                                {statusFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                                        الحالة: {statusFilter}
                                        <button type="button" onClick={() => setStatusFilter('')} className="w-4 h-4 rounded-md bg-blue-200/80 group-hover:bg-red-200 dark:bg-blue-800 dark:group-hover:bg-red-900 text-blue-600 group-hover:text-red-600 dark:text-blue-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {rankFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 dark:bg-purple-400" />
                                        الدرجة: {rankOptions.find(r => r.value === rankFilter)?.label || rankFilter}
                                        <button type="button" onClick={() => setRankFilter('')} className="w-4 h-4 rounded-md bg-purple-200/80 group-hover:bg-red-200 dark:bg-purple-800 dark:group-hover:bg-red-900 text-purple-600 group-hover:text-red-600 dark:text-purple-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {DepartmentFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200/80 dark:border-green-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400" />
                                        جهة العمل: {DepartmentOptions.find(d => d.value === DepartmentFilter)?.label || DepartmentFilter}
                                        <button type="button" onClick={() => setDepartmentFilter('')} className="w-4 h-4 rounded-md bg-green-200/80 group-hover:bg-red-200 dark:bg-green-800 dark:group-hover:bg-red-900 text-green-600 group-hover:text-red-600 dark:text-green-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {subDepartmentFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 dark:bg-teal-400" />
                                        جهة فرعية: {subDepartmentOptions.find(s => s.value === subDepartmentFilter)?.label || subDepartmentFilter}
                                        <button type="button" onClick={() => setSubDepartmentFilter('')} className="w-4 h-4 rounded-md bg-teal-200/80 group-hover:bg-red-200 dark:bg-teal-800 dark:group-hover:bg-red-900 text-teal-600 group-hover:text-red-600 dark:text-teal-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {governorateFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                                        المحافظة: {governorateOptions.find(g => g.value === governorateFilter)?.label || governorateFilter}
                                        <button type="button" onClick={() => setGovernorateFilter('')} className="w-4 h-4 rounded-md bg-amber-200/80 group-hover:bg-red-200 dark:bg-amber-800 dark:group-hover:bg-red-900 text-amber-600 group-hover:text-red-600 dark:text-amber-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {nameFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                                        الاسم: {nameFilter}
                                        <button type="button" onClick={() => setNameFilter('')} className="w-4 h-4 rounded-md bg-indigo-200/80 group-hover:bg-red-200 dark:bg-indigo-800 dark:group-hover:bg-red-900 text-indigo-600 group-hover:text-red-600 dark:text-indigo-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}
                                {policeNumberFilter && (
                                    <span className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 cursor-default">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                                        رقم الشرطة: {toArabicNumerals(policeNumberFilter)}
                                        <button type="button" onClick={() => setPoliceNumberFilter('')} className="w-4 h-4 rounded-md bg-rose-200/80 group-hover:bg-red-200 dark:bg-rose-800 dark:group-hover:bg-red-900 text-rose-600 group-hover:text-red-600 dark:text-rose-400 dark:group-hover:text-red-400 flex items-center justify-center transition-all duration-150 mr-0.5">
                                            <X className="w-2.5 h-2.5" />
                                        </button>
                                    </span>
                                )}

                                {/* Separator before clear all */}
                                <div className="w-px h-5 bg-blue-200 dark:bg-blue-800 mx-0.5" />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter('');
                                        setRankFilter('');
                                        setSubDepartmentFilter('');
                                        setDepartmentFilter('');
                                        setGovernorateFilter('');
                                        setNameFilter('');
                                        setPoliceNumberFilter('');
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 border border-red-200/80 dark:border-red-800 transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
                                >
                                    <FilterX className="w-3.5 h-3.5" />
                                    مسح الكل
                                </button>
                            </div>
                        )}

                        {/* Filter panel */}
                        {showFilter && (
                            <div className="p-5 bg-gradient-to-b from-slate-50 to-white dark:from-slate-700 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 shadow-sm">
                                <FilterBuilder filters={filters} />
                            </div>
                        )}

                        {/* الجدول */}
                        <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700">
                            <CustomDataTable
                                ref={tableRef}
                                columns={tableColumns}
                                ajax={ajaxConfig}
                                options={{
                                    processing: true,
                                    serverSide: true,
                                    scrollX: true,
                                    searching: false,
                                    ordering: true,
                                    order: [[0, 'asc']], // Default sort by excel_m initially
                                    layout: {
                                        topStart: 'buttons',
                                    },
                                    buttons: [
                                        'copy',
                                        'csv',
                                        'excel',
                                        'pdf',
                                        'print',
                                        'colvis',
                                    ],
                                    drawCallback: function () {
                                        // Collect all active text filters to highlight
                                        const termsToHighlight = [
                                            filtersRef.current.search,
                                            filtersRef.current.name,
                                            filtersRef.current.police_number
                                        ].filter(t => t && t.trim().length > 0) as string[];

                                        const wrapper = (this as any).api?.().table?.().container?.();
                                        const tbody = wrapper
                                            ? (wrapper as HTMLElement).querySelector('tbody')
                                            : document.querySelector('.dataTables_wrapper tbody');

                                        if (!tbody || termsToHighlight.length === 0) return;

                                        // Support Arabic numerals for search highlight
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
                                            // Skip action column cells
                                            if (td.querySelector('.action-btn')) return;

                                            const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
                                            const textNodes: Text[] = [];
                                            while (walker.nextNode()) {
                                                textNodes.push(walker.currentNode as Text);
                                            }

                                            textNodes.forEach((node) => {
                                                const text = node.textContent || '';
                                                if (!regex.test(text)) return;
                                                regex.lastIndex = 0; // Reset regex state

                                                const span = document.createElement('span');
                                                span.innerHTML = text.replace(
                                                    regex,
                                                    '<mark class="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm">$1</mark>'
                                                );
                                                node.parentNode?.replaceChild(span, node);
                                            });
                                        });
                                    },
                                } as any}
                                search={search}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* نافذة تأكيد الحذف */}
                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100">هل أنت متأكد؟</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                                سيتم حذف الفرد نهائياً من قاعدة البيانات. هذا الإجراء لا يمكن التراجع عنه.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-3">
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-lg shadow-red-500/30"
                            >
                                حذف
                            </AlertDialogAction>
                            <AlertDialogCancel className="hover:bg-slate-100">إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* نافذة PDF مخصص */}
                <AlertDialog open={customPdfOpen} onOpenChange={(open) => { if (!open) resetCustomPdfModal(); }}>
                    <AlertDialogContent dir="rtl" className="bg-white dark:bg-slate-800 border-0 shadow-xl max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <AlertDialogHeader className="text-right">
                            <AlertDialogTitle className="text-xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-purple-600" />
                                تصدير PDF مخصص
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-600 dark:text-slate-400 text-base">
                                اختر الأفراد المطلوبين وحدد عنوان واسم مخصص للشيت
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        <div className="flex-1 overflow-y-auto space-y-4 py-2 px-1">
                            {/* العنوان المخصص */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">العنوان المخصص</label>
                                <Input
                                    placeholder="مثال: كشف أفراد الحراسة"
                                    value={customPdfTitle}
                                    onChange={(e) => setCustomPdfTitle(e.target.value)}
                                    className="h-10"
                                />
                            </div>

                            {/* اسم الشيت */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">اسم الشيت</label>
                                <Input
                                    placeholder="مثال: حراسة يوم السبت"
                                    value={customPdfSheetName}
                                    onChange={(e) => setCustomPdfSheetName(e.target.value)}
                                    className="h-10"
                                />
                            </div>

                            {/* بحث الأفراد */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">اختر الأفراد</label>
                                <AsyncSelect
                                    placeholder="ابحث عن أفراد..."
                                    value={customPdfSelectedPersons}
                                    isMulti={true}
                                    cacheOptions
                                    defaultOptions
                                    loadOptions={loadPersonnelOptions}
                                    onChange={(newOptions) => {
                                        setCustomPdfSelectedPersons([...(newOptions || [])]);
                                    }}
                                    menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                    menuPosition="fixed"
                                    isRtl={true}
                                    styles={{
                                        menuPortal: (base) => ({ ...base, zIndex: 99999, pointerEvents: 'auto' as const }),
                                        control: (base) => ({
                                            ...base,
                                            minHeight: '42px',
                                            borderRadius: '0.5rem',
                                            borderColor: '#e2e8f0',
                                            textAlign: 'right' as const,
                                        }),
                                        menu: (base) => ({ ...base, textAlign: 'right' as const, zIndex: 99999 }),
                                        option: (base, state) => ({
                                            ...base,
                                            textAlign: 'right' as const,
                                            backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#f3f4f6' : '#ffffff',
                                            color: state.isSelected ? '#ffffff' : '#0f172a',
                                            cursor: 'pointer',
                                            '&:active': {
                                                backgroundColor: '#3b82f6',
                                                color: '#ffffff',
                                            },
                                            '&:hover': {
                                                backgroundColor: state.isSelected ? '#3b82f6' : '#f3f4f6',
                                                color: state.isSelected ? '#ffffff' : '#0f172a',
                                            }
                                        }),
                                    }}
                                    className="text-right"
                                    classNamePrefix="react-select"
                                    formatOptionLabel={(option: any, { inputValue }) =>
                                        highlightOptionLabel(option.label, inputValue || '')
                                    }
                                />
                            </div>

                            {/* الأفراد المختارين */}
                            {customPdfSelectedPersons.length > 0 && (
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                        الأفراد المختارين ({toArabicNumerals(customPdfSelectedPersons.length)} فرد)
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        {customPdfSelectedPersons.map((option: any) => (
                                            <div key={option.value} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm group">
                                                <div className="flex flex-col text-right">
                                                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{option.label}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCustomPdfSelectedPersons(prev => prev.filter((o: any) => o.value !== option.value));
                                                    }}
                                                    className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <AlertDialogFooter className="flex-row-reverse gap-3 pt-4 border-t border-slate-200 dark:border-slate-600">
                            <AlertDialogAction
                                onClick={handleCustomPdfSubmit}
                                disabled={customPdfSelectedPersons.length === 0 || customPdfSubmitting}
                                className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white shadow-lg shadow-purple-500/30 disabled:opacity-50"
                            >
                                {customPdfSubmitting ? (
                                    <><Loader2 className="w-4 h-4 animate-spin ml-2" /> جاري التصدير...</>
                                ) : (
                                    <><FileText className="w-4 h-4 ml-2" /> تصدير PDF</>
                                )}
                            </AlertDialogAction>
                            <AlertDialogCancel className="hover:bg-slate-100" onClick={resetCustomPdfModal}>إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}