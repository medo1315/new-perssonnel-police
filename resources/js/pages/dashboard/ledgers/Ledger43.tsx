import { useState, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import {
    ClipboardList, Download, Printer, FileSpreadsheet, Building2, CalendarDays
} from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { Loader2, Clock } from 'lucide-react';

interface SubDepartment {
    id: number;
    name: string;
}

interface Props {
    defaultDepartment: { id: number; name: string } | null;
    subDepartments: SubDepartment[];
    initialSubDept?: string;
    initialMonth?: string;
}

interface PersonnelDay {
    id: number;
    name: string;
    rank: string;
    police_number: string;
    days: Record<string, string>;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    'حاضر': { bg: 'linear-gradient(to bottom right, #06885dff, #0c8040ff)', text: '#ffffff', border: '#047857' }, // emerald
    'غ': { bg: 'linear-gradient(to bottom right, #f59e0b, #ffb026ff)', text: '#ffffff', border: '#e9c41fff' }, // amber
    'ج': { bg: 'linear-gradient(to bottom right, #f97316, #f96916ff)', text: '#ffffff', border: '#af3607ff' }, // orange
    'ر': { bg: 'linear-gradient(to bottom right, #6366f1, #281f8aff)', text: '#ffffff', border: '#281f8aff' }, // indigo
    'م': { bg: 'linear-gradient(to bottom right, #46c2adff, #46c2adff)', text: '#ffffff', border: '#0f766e' }, // teal
    'ندب': { bg: 'linear-gradient(to bottom right, #3b82f6, #3b82f6)', text: '#ffffff', border: '#1d4ed8' }, // blue
    'فرق': { bg: 'linear-gradient(to bottom right, #8b5cf6, #633fb9ff)', text: '#ffffff', border: '#6d28d9' }, // violet
    'إيقاف': { bg: 'linear-gradient(to bottom right, #d946ef, #c026d3)', text: '#ffffff', border: '#a21caf' }, // fuchsia
    'اجازه مرضي': { bg: 'linear-gradient(to bottom right, #ef4444, #dc2626)', text: '#ffffff', border: '#b91c1c' }, // red
    'منقطع': { bg: 'linear-gradient(to bottom right, #7f1d1d, #450a0a)', text: '#ffffff', border: '#450a0a' }, // dark red
    'مستشفى': { bg: 'linear-gradient(to bottom right, #00405eff, #00554eff)', text: '#ffffff', border: '#00554eff' }, // sky blue
    'منقول': { bg: 'linear-gradient(to bottom right, #475569, #1e293b)', text: '#ffffff', border: '#0f172a' }, // slate

};

const STATUS_PRINT_SYMBOLS: Record<string, string> = {
    'حاضر': '✓',
    'غ': 'غ',
    'ج': 'ج',
    'ر': 'ر',
    'م': 'م',
    'ندب': 'ندب',
    'فرق': 'فرق',
    'إيقاف': 'إيقاف',
    'اجازه مرضي': 'ج.م',
    'منقطع': 'منق',
    'مستشفى': 'مست',
    'منقول': 'نقل',

};

const STATUS_LABELS: Record<string, string> = {
    'حاضر': 'حاضر',
    'غ': 'غياب',
    'ج': 'أجازة',
    'ر': 'راحة',
    'م': 'مأمورية',
    'ندب': 'إنتداب',
    'فرق': 'فرقة',
    'إيقاف': 'موقوف',
    'اجازه مرضي': 'اجازة مرضية',
    'منقطع': 'منقطع',
    'مستشفى': 'مستشفى',
    'منقول': 'منقول',

};

const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

export default function Ledger43({ defaultDepartment, subDepartments, initialSubDept, initialMonth }: Props) {
    const [personnel, setPersonnel] = useState<PersonnelDay[]>([]);
    const [loading, setLoading] = useState(false);
    const [dailyLoading, setDailyLoading] = useState(false);
    const [daysInMonth, setDaysInMonth] = useState(30);
    const [selectedSubDept, setSelectedSubDept] = useState(initialSubDept || '');
    const [selectedMonth, setSelectedMonth] = useState(() => {
        if (initialMonth) return initialMonth;
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    });

    const subDeptOptions = useMemo<SelectOption[]>(() => {
        return subDepartments.map(sd => ({ value: String(sd.id), label: sd.name }));
    }, [subDepartments]);

    const monthOptions = useMemo<SelectOption[]>(() => {
        const opts: SelectOption[] = [];
        const now = new Date();
        for (let i = 0; i < 12; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = `${ARABIC_MONTHS[d.getMonth()]} ${toArabicNumerals(d.getFullYear())}`;
            opts.push({ value: val, label });
        }
        return opts;
    }, []);

    const selectedSubDeptName = useMemo(() => {
        return subDepartments.find(sd => String(sd.id) === selectedSubDept)?.name || 'كل الجهات';
    }, [subDepartments, selectedSubDept]);

    const selectedMonthLabel = useMemo(() => {
        const opt = monthOptions.find(o => o.value === selectedMonth);
        return opt?.label || selectedMonth;
    }, [monthOptions, selectedMonth]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ month: selectedMonth });
            if (selectedSubDept) params.set('sub_department_id', selectedSubDept);

            const response = await fetch(route('reports.ledger43.data') + '?' + params.toString(), {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setPersonnel(data.personnel || []);
            setDaysInMonth(data.days_in_month || 30);
        } catch (err) {
            console.error('Error fetching ledger 43 data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedSubDept) {
            fetchData();
        }
    }, [selectedSubDept, selectedMonth]);

    // Sync state with URL
    useEffect(() => {
        const params: any = {};
        if (selectedSubDept) params.sub_department_id = selectedSubDept;
        if (selectedMonth) params.month = selectedMonth;

        router.get(route('reports.ledger43'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: [], // Don't re-fetch props from server
        });
    }, [selectedSubDept, selectedMonth]);

    const handleDailyPreview = async () => {
        setDailyLoading(true);
        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const initialDate = tomorrow.toISOString().split('T')[0];

            const response = await fetch(route('reports.ledger43.daily-summary') + '?date=' + initialDate, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const result = await response.json();
            if (!result.success) throw new Error(result.message);

            const printWindow = window.open('', '_blank');
            if (!printWindow) return;

            const nameMapping: Record<string, string> = {
                '2م': '٢م',
                '3م': '٣م',
                'المركز الاول': 'م١',
                'المركز الثانى': 'م٢',
                'المركز الثاني': 'م٢',
                'الأهداف الحيوية': 'الأهداف الحيوية',
                'المركز الثالث': 'الأهداف الحيوية',
                'المركز الرابع': 'م٤',
                'المركز الخامس': 'م٥',
                'الاشغال': 'الأشغال + المشروعات',
                'السجن': 'السجن س . د',
                'إ.\u0627\u0644\u062a\u062f\u0631\u064a\u0628': 'إدارة التدريب'
            };

            printWindow.document.write(`
                <html dir="rtl">
                <head>
                    <meta charset="UTF-8">
                    <title>يومية أفراد قوة الإدارة</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body {
                            font-family: Arial, sans-serif;
                            background: #fff;
                            margin: 0;
                            padding: 0;
                            padding-top: 30mm; /* Forced 3cm gap */
                        }
                        #wrapper {
                            transform-origin: top center;
                            width: max-content;
                            margin: 0 auto;
                        }
                        h2 { text-align: center; margin-bottom: 20px; font-size: 20px; font-weight: bold; color: #000080; white-space: nowrap; font-family: Arial, sans-serif; }
                        table { border-collapse: collapse; border: 2px solid #000; margin: 0 auto; width: auto; }
                        th { border: 1px solid #000; background: #f0f0f0; padding: 5px 4px; font-weight: bold; text-align: center; font-size: 12px; white-space: nowrap; }
                        td { border: 1px solid #000; padding: 5px 4px; text-align: center; font-size: 12px; white-space: nowrap; }
                        td.dept { text-align: right; padding-right: 8px; }
                        tr.sub-total td { background: #e8e8e8; font-weight: bold; font-size: 13px; }
                        tr.grand-total td { background: #c0c0c0; font-weight: 900; font-size: 14px; }
                        @media print {
                            .no-print { display: none !important; }
                            @page { size: A4 portrait; margin: 0; }
                            body { padding-top: 30mm; }
                            #wrapper { margin: 0 auto; }
                        }

                        /* Custom Date Picker Styles */
                        .custom-datepicker-popover {
                            position: absolute;
                            top: calc(100% + 8px);
                            right: 0;
                            background: #ffffff;
                            border: 2px solid #cbd5e1;
                            border-radius: 12px;
                            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                            padding: 12px;
                            z-index: 1000;
                            display: none;
                            width: 250px;
                            direction: rtl;
                            user-select: none;
                            font-family: Arial, sans-serif;
                        }
                        .custom-datepicker-popover.open {
                            display: block;
                        }
                        .calendar-header {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            margin-bottom: 8px;
                            gap: 4px;
                        }
                        .calendar-header select {
                            padding: 3px 6px;
                            border: 1px solid #cbd5e1;
                            border-radius: 6px;
                            font-size: 12px;
                            font-weight: bold;
                            color: #1e293b;
                            outline: none;
                            cursor: pointer;
                            background: #f8fafc;
                        }
                        .calendar-header button {
                            background: none;
                            border: none;
                            cursor: pointer;
                            color: #64748b;
                            padding: 4px;
                            border-radius: 6px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }
                        .calendar-header button:hover {
                            background: #f1f5f9;
                            color: #1e293b;
                        }
                        .calendar-grid {
                            display: grid;
                            grid-template-columns: repeat(7, 1fr);
                            gap: 2px;
                            text-align: center;
                        }
                        .weekday-label {
                            font-size: 10px;
                            font-weight: bold;
                            color: #64748b;
                            padding: 4px 0;
                        }
                        .calendar-day {
                            font-size: 11px;
                            font-weight: bold;
                            color: #1e293b;
                            padding: 5px 0;
                            border-radius: 6px;
                            cursor: pointer;
                            transition: all 0.1s;
                        }
                        .calendar-day:hover {
                            background: #eff6ff;
                            color: #2563eb;
                        }
                        .calendar-day.selected {
                            background: #2563eb !important;
                            color: #ffffff !important;
                        }
                        .calendar-day.empty {
                            cursor: default;
                            background: none !important;
                        }
                    </style>
                </head>
                <body>
                    <div class="no-print" style="position:fixed;top:8px;left:8px;display:flex;align-items:center;gap:12px;z-index:999;background:#ffffff;padding:8px 16px;border-radius:10px;box-shadow:0 4px 12px rgba(0,0,0,0.15);border:1px solid #e2e8f0;direction:rtl;">
                        <div style="display:flex;align-items:center;gap:6px;position:relative;">
                            <span style="font-size:13px;font-weight:bold;color:#1e293b;font-family:Arial, sans-serif;">تاريخ اليومية:</span>
                            <div class="custom-datepicker-container" style="position:relative;display:inline-block;">
                                <input type="text" id="daily-date-input" readonly style="padding:6px 32px 6px 12px;border:2px solid #cbd5e1;border-radius:8px;font-size:13px;font-weight:bold;outline:none;cursor:pointer;font-family:Arial, sans-serif;width:140px;text-align:right;" />
                                <span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);color:#94a3b8;pointer-events:none;display:flex;align-items:center;">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                </span>
                                
                                <div id="custom-datepicker-popover" class="custom-datepicker-popover">
                                    <div class="calendar-header">
                                        <button id="prev-month-btn" type="button" title="الشهر السابق">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                        </button>
                                        <div style="display:flex;gap:4px;flex:1;justify-content:center;">
                                            <select id="calendar-month-select"></select>
                                            <select id="calendar-year-select"></select>
                                        </div>
                                        <button id="next-month-btn" type="button" title="الشهر التالي">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                        </button>
                                    </div>
                                    <div class="calendar-grid">
                                        <div class="weekday-label">سبت</div>
                                        <div class="weekday-label">أحد</div>
                                        <div class="weekday-label">إثنين</div>
                                        <div class="weekday-label">ثلاثاء</div>
                                        <div class="weekday-label">أربعاء</div>
                                        <div class="weekday-label">خميس</div>
                                        <div class="weekday-label">جمعة</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button onclick="window.print()" style="padding:8px 16px;background:#2563eb;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;font-size:13px;transition:background 0.2s;">طباعة</button>
                        <button onclick="window.close()" style="padding:8px 16px;background:#64748b;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;font-size:13px;transition:background 0.2s;">إغلاق</button>
                        <span id="loading-indicator" style="display:none;font-size:13px;color:#2563eb;font-weight:bold;margin-right:8px;">جاري التحميل...</span>
                    </div>

                    <div id="wrapper">
                        <h2>يومية أفراد قوة الإدارة</h2>
                        <table>
                            <thead>
                                <tr>
                                    <th rowspan="2" colspan="2" style="width:1px">الجهـة</th>
                                    <th rowspan="2">القوة</th>
                                    <th colspan="2">اجازة</th>
                                    <th rowspan="2">مرضى</th>
                                    <th rowspan="2">راحة</th>
                                    <th rowspan="2">غياب</th>
                                    <th rowspan="2">ايقاف</th>
                                    <th rowspan="2">مستشفى</th>
                                    <th colspan="3">مأمورية</th>
                                    <th colspan="3">انتداب</th>
                                    <th rowspan="2">فرقة</th>
                                    <th rowspan="2">خارج</th>
                                    <th rowspan="2">صافى</th>
                                </tr>
                                <tr>
                                    <th>دورية</th>
                                    <th>طارئة</th>
                                    <th>داخلية</th>
                                    <th>خارجية</th>
                                    <th>حفظ سلام</th>
                                    <th>داخلي</th>
                                    <th>خارجي</th>
                                    <th>الخارجية</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>

                    <script>
                        var presidentialIds = [38, 29, 4, 21, 41, 42, 22, 28, 11, 43, 44, 45, 9, 13, 10, 23];
                        var centersIds = [20, 8, 12, 14, 15, 16, 17, 18, 19, 7, 3, 24, 5, 6, 25];
                        var nameMapping = ${JSON.stringify(nameMapping)};

                        function toArabicNumerals(num) {
                            if (num === null || num === undefined) return '';
                            var numStr = String(num);
                            var arabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
                            return numStr.replace(/[0-9]/g, function(w) { return arabic[+w]; });
                        }

                        function formatCell(val) {
                            return val === 0 ? '-' : toArabicNumerals(val);
                        }

                        function getDisplayName(sd) {
                            return nameMapping[sd.name] || sd.name;
                        }

                        function renderTable(result) {
                            var sub_departments = result.sub_departments.filter(function(sd) {
                                return sd.name !== 'ش.إدارية' && sd.name !== 'الوكلاء';
                            });
                            var stats = result.stats;
                            var dateVal = result.date;
                            
                            // Format Header Date
                            var printDate = new Date(dateVal);
                            var dateStr = toArabicNumerals(printDate.getDate()) + ' / ' + toArabicNumerals(printDate.getMonth() + 1) + ' / ' + toArabicNumerals(printDate.getFullYear());
                            var dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(printDate);
                            
                            document.querySelector('h2').innerText = 'يومية أفراد قوة الإدارة عن يوم ( ' + dayName + ' ) الموافق ' + dateStr + ' م';
                            
                            // Grouping
                            var groups = {};
                            var roots = [];
                            
                            var riasRoot = { id: -1, name: 'الرئــــــــــــــــــــــــــــــــاســـــــــــــــــــــــــة', parent_id: null };
                            roots.push(riasRoot);
                            groups[-1] = sub_departments
                                .filter(function(sd) { return presidentialIds.includes(sd.id); })
                                .sort(function(a, b) { return presidentialIds.indexOf(a.id) - presidentialIds.indexOf(b.id); })
                                .map(function(sd) { return Object.assign({}, sd, { name: getDisplayName(sd) }); });
                                
                            var centersRoot = { id: -2, name: '', parent_id: null };
                            roots.push(centersRoot);
                            groups[-2] = sub_departments
                                .filter(function(sd) { return centersIds.includes(sd.id); })
                                .sort(function(a, b) { return centersIds.indexOf(a.id) - centersIds.indexOf(b.id); })
                                .map(function(sd) { return Object.assign({}, sd, { name: getDisplayName(sd) }); });
                                
                            var processedIds = new Set(presidentialIds.concat(centersIds).concat([29, 38]));
                            
                            sub_departments.forEach(function(sd) {
                                if (processedIds.has(sd.id)) return;
                                var mappedSd = Object.assign({}, sd, { name: getDisplayName(sd) });
                                if (mappedSd.parent_id && !processedIds.has(mappedSd.parent_id)) {
                                    if (!groups[mappedSd.parent_id]) groups[mappedSd.parent_id] = [];
                                    groups[mappedSd.parent_id].push(mappedSd);
                                } else {
                                    roots.push(mappedSd);
                                }
                            });
                            
                            var tableRows = '';
                            var grandTotal = {
                                force: 0, annual: 0, emergency: 0, sick: 0, rest: 0, absent: 0, suspended: 0, hospital: 0,
                                intMis: 0, extMis: 0, pkMis: 0, intDeg: 0, extDeg: 0, forMin: 0, team: 0, outside: 0, net: 0
                            };
                            
                            function renderRow(sd, indent, isChild, useColspan) {
                                var s = stats[sd.id] || {
                                    force: 0, annual: 0, emergency: 0, sick: 0, rest: 0, absent: 0, suspended: 0, hospital: 0,
                                    intMis: 0, extMis: 0, pkMis: 0, intDeg: 0, extDeg: 0, forMin: 0, team: 0, outside: 0, net: 0
                                };
                                if (!groups[sd.id]) {
                                    Object.keys(grandTotal).forEach(function(key) {
                                        grandTotal[key] += s[key] || 0;
                                    });
                                }
                                
                                return '<tr>' +
                                    (useColspan ? '<td colspan="2" style="border:1px solid #000; padding:4px; text-align:right; padding-right:10px; font-weight:bold; white-space:nowrap">' + sd.name + '</td>' : '') +
                                    (!isChild && !useColspan ? '<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold;">-</td>' : '') +
                                    (!useColspan ? '<td style="border:1px solid #000; padding:4px; text-align:' + (indent ? 'right' : 'center') + '; font-weight:' + (indent ? 'normal' : 'bold') + '; padding-right:' + (indent ? '10px' : '4px') + '; white-space:nowrap">' + sd.name + '</td>' : '') +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.force) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.annual) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.emergency) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.sick) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.rest) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.absent) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.suspended) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.hospital) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.intMis) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.extMis) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.pkMis) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.intDeg) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.extDeg) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.forMin) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(s.team) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(s.outside) + '</td>' +
                                    '<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(s.net) + '</td>' +
                                    '</tr>';
                            }
                            
                            roots.forEach(function(root) {
                                var children = groups[root.id] || [];
                                if (children.length > 0 && root.name !== '') {
                                    var subTotal = children.reduce(function(acc, child) {
                                        var s = stats[child.id] || {};
                                        Object.keys(acc).forEach(function(key) {
                                            acc[key] += s[key] || 0;
                                        });
                                        return acc;
                                    }, {
                                        force: 0, annual: 0, emergency: 0, sick: 0, rest: 0, absent: 0, suspended: 0, hospital: 0,
                                        intMis: 0, extMis: 0, pkMis: 0, intDeg: 0, extDeg: 0, forMin: 0, team: 0, outside: 0, net: 0
                                    });
                                    
                                    var firstChild = children[0];
                                    var fs = stats[firstChild.id] || { force: 0, annual: 0, emergency: 0, sick: 0, rest: 0, absent: 0, suspended: 0, hospital: 0, intMis: 0, extMis: 0, pkMis: 0, intDeg: 0, extDeg: 0, forMin: 0, team: 0, outside: 0, net: 0 };
                                    
                                    if (!groups[firstChild.id]) {
                                        Object.keys(grandTotal).forEach(function(key) {
                                            grandTotal[key] += fs[key] || 0;
                                        });
                                    }
                                    
                                    tableRows += '<tr>' +
                                        '<td rowspan="' + (children.length + 1) + '" style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold; writing-mode: vertical-rl; transform: rotate(180deg); background:#fef3c7">' + root.name + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:right; padding-right:10px">' + firstChild.name + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.force) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.annual) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.emergency) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.sick) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.rest) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.absent) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.suspended) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.hospital) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.intMis) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.extMis) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.pkMis) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.intDeg) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.extDeg) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.forMin) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center;">' + formatCell(fs.team) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(fs.outside) + '</td>' +
                                        '<td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(fs.net) + '</td>' +
                                        '</tr>';
                                        
                                    children.slice(1).forEach(function(child) {
                                        tableRows += renderRow(child, true, true);
                                    });
                                    
                                    tableRows += '<tr style="background:#e5e7eb; font-weight:bold">' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">إجمالي</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.force) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.annual) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.emergency) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.sick) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.rest) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.absent) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.suspended) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.hospital) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.intMis) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.extMis) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.pkMis) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.intDeg) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.extDeg) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.forMin) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center;">' + formatCell(subTotal.team) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(subTotal.outside) + '</td>' +
                                        '<td style="border:2px solid #000; padding:4px; text-align:center; font-weight:bold">' + formatCell(subTotal.net) + '</td>' +
                                        '</tr>';
                                } else if (children.length > 0 && root.name === '') {
                                    children.forEach(function(child) {
                                        tableRows += renderRow(child, false, false, true);
                                    });
                                } else {
                                    tableRows += renderRow(root, false, false, true);
                                }
                            });
                            
                            tableRows += '<tr style="background:#cccccc; font-weight:900; font-size:14px">' +
                                '<td colspan="2" style="border:2px solid #000; padding:6px; text-align:center;">الإجمالي</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.force) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.annual) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.emergency) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.sick) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.rest) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.absent) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.suspended) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.hospital) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.intMis) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.extMis) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.pkMis) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.intDeg) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.extDeg) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.forMin) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.team) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.outside) + '</td>' +
                                '<td style="border:2px solid #000; padding:6px; text-align:center;">' + toArabicNumerals(grandTotal.net) + '</td>' +
                                '</tr>';
                                
                            document.querySelector('tbody').innerHTML = tableRows;
                        }

                        function updateData(targetDate) {
                            var loader = document.getElementById('loading-indicator');
                            loader.style.display = 'inline-block';
                            
                            var fetchUrl = '${route('reports.ledger43.daily-summary')}?date=' + targetDate;
                            fetch(fetchUrl, {
                                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                                credentials: 'include'
                            })
                            .then(function(res) { return res.json(); })
                            .then(function(result) {
                                loader.style.display = 'none';
                                if (!result.success) {
                                    alert('فشل في تحميل بيانات اليومية');
                                    return;
                                }
                                renderTable(result);
                                fitToPage();
                            })
                            .catch(function(err) {
                                loader.style.display = 'none';
                                console.error(err);
                                alert('حدث خطأ أثناء تحميل بيانات اليومية');
                            });
                        }

                        var initialData = ${JSON.stringify(result)};
                        renderTable(initialData);

                        // Custom Date Picker Logic
                        var selectedDate = new Date('${initialDate}');
                        var currentShownDate = new Date(selectedDate);
                        var dateInput = document.getElementById('daily-date-input');
                        var popover = document.getElementById('custom-datepicker-popover');
                        var monthSelect = document.getElementById('calendar-month-select');
                        var yearSelect = document.getElementById('calendar-year-select');

                        var monthsArabic = [
                            'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                            'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
                        ];

                        // Populate month select
                        monthsArabic.forEach(function(m, idx) {
                            var opt = document.createElement('option');
                            opt.value = idx;
                            opt.innerText = m;
                            monthSelect.appendChild(opt);
                        });

                        // Populate year select
                        var startYear = 1990;
                        var endYear = 2050;
                        for (var y = startYear; y <= endYear; y++) {
                            var opt = document.createElement('option');
                            opt.value = y;
                            opt.innerText = toArabicNumerals(y);
                            yearSelect.appendChild(opt);
                        }

                        function renderCalendar() {
                            var year = currentShownDate.getFullYear();
                            var month = currentShownDate.getMonth();
                            
                            monthSelect.value = month;
                            yearSelect.value = year;
                            
                            var dayCells = popover.querySelectorAll('.calendar-day');
                            dayCells.forEach(function(c) { c.remove(); });
                            
                            var firstDay = new Date(year, month, 1);
                            // Sunday is 0, Monday is 1, ..., Saturday is 6
                            // We want Saturday to be index 0:
                            // Sat=0, Sun=1, Mon=2, Tue=3, Wed=4, Thu=5, Fri=6
                            var startDayIndex = (firstDay.getDay() + 1) % 7; 
                            
                            var daysInM = new Date(year, month + 1, 0).getDate();
                            
                            var grid = popover.querySelector('.calendar-grid');
                            for (var i = 0; i < startDayIndex; i++) {
                                var emptyCell = document.createElement('div');
                                emptyCell.className = 'calendar-day empty';
                                grid.appendChild(emptyCell);
                            }
                            
                            for (var d = 1; d <= daysInM; d++) {
                                var dayCell = document.createElement('div');
                                dayCell.className = 'calendar-day';
                                dayCell.innerText = toArabicNumerals(d);
                                dayCell.dataset.day = d;
                                
                                if (year === selectedDate.getFullYear() && month === selectedDate.getMonth() && d === selectedDate.getDate()) {
                                    dayCell.classList.add('selected');
                                }
                                
                                dayCell.addEventListener('click', function(e) {
                                    var clickedDay = parseInt(this.dataset.day);
                                    selectedDate = new Date(year, month, clickedDay);
                                    
                                    var y = selectedDate.getFullYear();
                                    var m = String(selectedDate.getMonth() + 1).padStart(2, '0');
                                    var dayStr = String(selectedDate.getDate()).padStart(2, '0');
                                    var isoDate = y + '-' + m + '-' + dayStr;
                                    
                                    var displayStr = toArabicNumerals(selectedDate.getDate()) + ' / ' + toArabicNumerals(selectedDate.getMonth() + 1) + ' / ' + toArabicNumerals(selectedDate.getFullYear());
                                    dateInput.value = displayStr;
                                    
                                    popover.classList.remove('open');
                                    updateData(isoDate);
                                });
                                
                                grid.appendChild(dayCell);
                            }
                        }

                        // Set initial display value
                        var initDisplayStr = toArabicNumerals(selectedDate.getDate()) + ' / ' + toArabicNumerals(selectedDate.getMonth() + 1) + ' / ' + toArabicNumerals(selectedDate.getFullYear());
                        dateInput.value = initDisplayStr;

                        renderCalendar();

                        dateInput.addEventListener('click', function(e) {
                            popover.classList.toggle('open');
                        });

                        monthSelect.addEventListener('change', function() {
                            currentShownDate.setMonth(parseInt(this.value));
                            renderCalendar();
                        });

                        yearSelect.addEventListener('change', function() {
                            currentShownDate.setFullYear(parseInt(this.value));
                            renderCalendar();
                        });

                        document.getElementById('prev-month-btn').addEventListener('click', function() {
                            currentShownDate.setMonth(currentShownDate.getMonth() - 1);
                            renderCalendar();
                        });

                        document.getElementById('next-month-btn').addEventListener('click', function() {
                            currentShownDate.setMonth(currentShownDate.getMonth() + 1);
                            renderCalendar();
                        });

                        document.addEventListener('click', function(e) {
                            var container = document.querySelector('.custom-datepicker-container');
                            if (!container.contains(e.target)) {
                                popover.classList.remove('open');
                            }
                        });

                        function fitToPage() {
                            var wrapper = document.getElementById('wrapper');
                            var vw = document.documentElement.clientWidth;
                            var vh = document.documentElement.clientHeight;
                            var ww = wrapper.offsetWidth;
                            var wh = wrapper.offsetHeight;
                            var scale = Math.min((vw - 40) / ww, (vh - 40) / wh);
                            wrapper.style.transform = 'scale(' + scale + ')';
                            wrapper.style.transformOrigin = 'top center';
                        }
                        window.onload = fitToPage;
                        window.onresize = fitToPage;
                        window.onbeforeprint = function() {
                            var wrapper = document.getElementById('wrapper');
                            var pw = 720; // Approx 190mm
                            var ph = 950; // Approx 250mm (A4 297mm - 30mm top - 17mm bottom)
                            var ww = wrapper.offsetWidth;
                            var wh = wrapper.offsetHeight;
                            var scale = Math.min(pw / ww, ph / wh);
                            wrapper.style.transform = 'scale(' + scale + ')';
                            wrapper.style.transformOrigin = 'top center';
                        };
                        window.onafterprint = fitToPage;
                    <\/script>
                </body>
                </html>
            `);
            printWindow.document.close();
        } catch (err) {
            console.error('Error fetching daily summary:', err);
            alert('حدث خطأ أثناء تحميل معاينة اليومية');
        } finally {
            setDailyLoading(false);
        }
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const [year, month] = selectedMonth.split('-').map(Number);
        const dayHeaders = Array.from({ length: daysInMonth }, (_, i) => {
            const date = new Date(year, month - 1, i + 1);
            const dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
            return `<th style="border:1px solid #000; padding:0; text-align:center; font-weight:bold; min-width:20px; vertical-align: bottom;">
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%;">
                    <div style="writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; font-size: 10px; font-weight: 900; padding: 2px 0; font-family: 'Cairo', sans-serif;">${dayName}</div>
                    <div style="width: 100%; background: #eeeeee; padding: 1px 0; font-size: 9px; font-weight: 900; border-top: 1px solid #000; font-family: 'Cairo', sans-serif; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact;">${toArabicNumerals(i + 1)}</div>
                </div>
            </th>`;
        }).join('');

        const totalHeaders = Object.keys(STATUS_COLORS).map(status =>
            `<th class="status-header" style="border:1px solid #000; padding:1px; text-align:center; font-weight:bold; font-size:10px; min-width:20px; background:${STATUS_COLORS[status].bg}; color:#000; font-family: 'Cairo', sans-serif;" title="${STATUS_LABELS[status] || status}">${STATUS_PRINT_SYMBOLS[status]}</th>`
        ).join('');


        const tableRows = personnel.map((p, idx) => {
            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                const s = p.days[String(i + 1)];
                return s !== undefined ? s : 'حاضر';
            });
            const counts = activeDaysStatuses.reduce((acc, status) => {
                if (status) {
                    acc[status] = (acc[status] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            const dayCells = activeDaysStatuses.map(status => {
                if (!status) {
                    return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:11px; font-weight:bold; background:#ffffff; color:#000;">-</td>`;
                }
                const symbol = STATUS_PRINT_SYMBOLS[status] || status;
                const colors = STATUS_COLORS[status] || STATUS_COLORS['حاضر'];
                // Force black text for maximum visibility in print
                return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:11px; font-weight:900; background:${colors.bg}; color:#000;">${symbol}</td>`;
            }).join('');

            const totalCells = Object.entries(STATUS_COLORS).map(([status, colors]) => {
                const count = counts[status] || 0;
                return `<td style="border:1px solid #000; padding:1px; text-align:center; font-size:11px; font-weight:bold; background:${count > 0 ? colors.bg : '#fff'}; color:#000;">${count > 0 ? toArabicNumerals(count) : '-'}</td>`;
            }).join('');

            return `
                <tr>
                    <td style="border:1px solid #000; padding:2px; text-align:center; font-weight:bold; font-size:12px">${toArabicNumerals(idx + 1)}</td>
                    <td style="border:1px solid #000; padding:2px; text-align:right; font-weight:bold; font-size:13px; white-space:nowrap; padding-right:6px">${p.name}</td>
                    <td style="border:1px solid #000; padding:2px; text-align:center; font-weight:bold; font-size:12px">${p.rank || '-'}</td>
                    ${dayCells}
                    ${totalCells}
                </tr>
            `;
        }).join('');

        printWindow.document.write(`
            <html dir="rtl">
            <head>
                <title>دفتر ٤٣ - ${selectedMonthLabel}</title>
                <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
                <style>
                    @media print {
                        .no-print { display: none !important; }
                        @page { size: landscape; margin: 3mm; }
                        #wrapper { width: 100% !important; transform: none !important; margin: 0; padding: 2mm; }
                        table { width: 100% !important; table-layout: auto; }
                        th, td { padding: 1px 2px !important; font-size: 8px !important; }
                        h2 { font-size: 14px !important; margin-bottom: 4px !important; }
                    }
                    body { font-family: 'Cairo', sans-serif; padding: 0; margin: 0; background: #fff; }
                    #wrapper { transform-origin: top center; width: max-content; padding: 5mm; margin: 0 auto; }
                    table { border-collapse: collapse; border: 2px solid #000; table-layout: auto; width: 100%; }
                    th { border: 1px solid #000; padding: 2px 4px; font-weight: bold; font-family: 'Cairo', sans-serif; }
                    th:not(.status-header) {
                        background-color: #eeeeee !important;
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                    td { border: 1px solid #000; padding: 2px 4px; font-family: 'Cairo', sans-serif; }
                    h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; font-family: 'Cairo', sans-serif; }
                    .legend { display: flex; gap: 8px; justify-content: center; margin: 10px 0; flex-wrap: wrap; font-size: 11px; font-family: 'Cairo', sans-serif; }
                    .legend-item { display: flex; align-items: center; gap: 4px; border-radius: 9999px; padding: 2px 8px; border: 1px solid; color: #000 !important; }
                    .no-print-btn { position: fixed; top: 10px; right: 10px; padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; z-index: 9999; }
                </style>
            </head>
            <body>
                <button class="no-print no-print-btn" onclick="window.close()">إغلاق</button>
                <div id="wrapper">
                    <h2>دفتر ٤٣ — ${selectedSubDeptName} — ${selectedMonthLabel}</h2>
                    <div class="legend no-print">
                        ${Object.entries(STATUS_PRINT_SYMBOLS).map(([k, v]) => `
                            <span class="legend-item" style="background:${STATUS_COLORS[k]?.bg || '#f0fdf4'}; border-color:${STATUS_COLORS[k]?.border || '#bbb'}; color:#000">
                                <span style="font-weight:bold">${v}</span>
                                <span style="opacity: 0.6; margin: 0 4px">=</span>
                                <span style="font-weight:bold">${STATUS_LABELS[k] || k}</span>
                            </span>
                        `).join('')}
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th rowspan="2" style="width:24px; font-size:12px; font-family: 'Cairo', sans-serif;">م</th>
                                <th rowspan="2" style="min-width:150px; font-size:13px; font-family: 'Cairo', sans-serif;">الاسم</th>
                                <th rowspan="2" style="width:70px; font-size:12px; font-family: 'Cairo', sans-serif;">الدرجة</th>
                                <th colspan="${daysInMonth}" style="font-size:13px; font-family: 'Cairo', sans-serif;">أيام الشهر</th>
                                <th colspan="${Object.keys(STATUS_COLORS).length}" style="font-size:13px; font-family: 'Cairo', sans-serif;">تجميع الحالة</th>
                            </tr>
                            <tr>
                                ${dayHeaders}
                                ${totalHeaders}
                            </tr>
                        </thead>
                        <tbody>${tableRows}</tbody>
                    </table>
                </div>

                <script>
                    function fitToPage() {
                        var wrapper = document.getElementById('wrapper');
                        if (!wrapper) return;
                        var vw = window.innerWidth;
                        var vh = window.innerHeight;
                        var ww = wrapper.scrollWidth;
                        var wh = wrapper.scrollHeight;
                        // Allow scale > 1 so the table expands to fill the page
                        var scale = Math.min((vw - 40) / ww, (vh - 40) / wh);
                        wrapper.style.transform = 'scale(' + scale + ')';
                        wrapper.style.transformOrigin = 'top center';
                    }

                    window.onload = function() {
                        setTimeout(fitToPage, 100);
                    };
                    window.onresize = fitToPage;

                    window.onbeforeprint = function() {
                        var wrapper = document.getElementById('wrapper');
                        if (!wrapper) return;
                        // Remove transform for print — CSS @media print handles layout
                        wrapper.style.transform = 'none';
                    };
                    window.onafterprint = function() {
                        setTimeout(fitToPage, 100);
                    };
                <\/script>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 500);
    };

    const handleExportExcel = () => {
        const dataForExcel = personnel.map((p, idx) => {
            const row: any = {
                'م': toArabicNumerals(idx + 1),
                'الاسم': p.name,
                'الدرجة': p.rank || '-',
            };

            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                const s = p.days[String(i + 1)];
                return s !== undefined ? s : 'حاضر';
            });
            const counts = activeDaysStatuses.reduce((acc, status) => {
                if (status) {
                    acc[status] = (acc[status] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            for (let d = 1; d <= daysInMonth; d++) {
                row[toArabicNumerals(d)] = activeDaysStatuses[d - 1] || 'غير مسجل';
            }

            Object.keys(STATUS_COLORS).forEach(status => {
                row[`إجمالي (${STATUS_LABELS[status] || status})`] = counts[status] ? toArabicNumerals(counts[status]) : '';
            });

            return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'دفتر ٤٣');
        XLSX.writeFile(workbook, `Ledger43_${selectedMonth}.xlsx`);
    };

    // Click handler for person names
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const personAction = target.closest('[data-action="view-person"]');
            if (personAction) {
                const personId = personAction.getAttribute('data-person-id');
                if (personId) router.visit(`/personnel/view/${personId}`);
            }
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    return (
        <DashboardLayout>
            <Head title="دفتر ٤٣" />
            <div className="space-y-6 p-2 md:p-6" dir="rtl">
                <PageGradientHeader 
                    title="دفتر ٤٣" 
                    description="متابعة الحضور والغياب الشهري لجميع الأفراد حسب الجهة الفرعية."
                    pageInfo={{
                        title: "دفتر ٤٣ (الحضور والغياب)",
                        description: "يعتبر هذا الدفتر السجل الرسمي لمتابعة الحضور، الغياب، الإجازات والراحات لجميع الأفراد بشكل يومي وشهري.",
                        sections: [
                            {
                                title: "تسجيل الحضور والغياب",
                                content: "يتم اختيار اليوم من التقويم ثم تسجيل حالة كل فرد (حضور، غياب، راحة، مأمورية، إلخ) مع إمكانية إضافة ملاحظات."
                            },
                            {
                                title: "دلالة الرموز والألوان",
                                content: "كل حالة لها لون ورمز مميز لتسهيل القراءة (مثال: 'ح' حضور باللون الأخضر، 'غ' غياب باللون الأحمر، 'ر' راحة باللون الأزرق)."
                            },
                            {
                                title: "الإحصائيات",
                                content: "يقوم النظام آلياً بحساب إجمالي أيام الحضور والغياب والإجازات لكل فرد بنهاية الشهر المعروض."
                            }
                        ],
                        tips: [
                            "استخدم 'تعبئة سريعة (الكل حضور)' لتوفير الوقت، ثم قم بتعديل حالات الغياب والإجازات فقط.",
                            "يمكنك تصدير وطباعة دفتر ٤٣ الشهري لتقديمه كتقرير رسمي للجهات المختصة."
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-2xl text-white font-black">دفتر ٤٣ — الحضور والغياب</h1>
                            <p className="text-blue-100 dark:text-blue-200">
                                متابعة يومية لحالة كل فرد خلال الشهر المختار وتجميع لحالاته
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <ClipboardList className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Card className="border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden rounded-[2rem]">
                    <div className="p-4 md:p-6 space-y-4 border-b border-slate-100 bg-slate-50/50">
                        {/* Filters Row */}
                        <div className="flex flex-wrap items-end gap-4">
                            <div className="space-y-2 text-right min-w-[220px] flex-1">
                                <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                    <Building2 className="h-4 w-4 text-blue-600" />
                                    الجهة الفرعية
                                </label>
                                <ReactSelect
                                    options={subDeptOptions}
                                    value={selectedSubDept}
                                    onChange={(value: string) => setSelectedSubDept(value || '')}
                                    placeholder="اختر الجهة الفرعية..."
                                    className="text-right"
                                />
                            </div>
                            <div className="space-y-2 text-right min-w-[200px]">
                                <label className="flex flex-row-reverse items-center justify-end gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                    <CalendarDays className="h-4 w-4 text-blue-600" />
                                    الشهر
                                </label>
                                <ReactSelect
                                    options={monthOptions}
                                    value={selectedMonth}
                                    onChange={(value: string) => setSelectedMonth(value || selectedMonth)}
                                    placeholder="اختر الشهر..."
                                    className="text-right"
                                />
                            </div>
                            <div className="flex items-center gap-2 pb-0.5">

                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-emerald-600 hover:bg-white hover:text-blue-600 hover:border-blue-200 transition-all"
                                    onClick={handleExportExcel}
                                    disabled={personnel.length === 0}
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> تصدير Excel
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-amber-600 hover:bg-white hover:text-amber-700 hover:border-amber-200 transition-all shadow-sm"
                                    onClick={handleDailyPreview}
                                    disabled={dailyLoading}
                                >
                                    {dailyLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />} معاينة اليومية
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="rounded-xl gap-2 h-9 px-4 text-xs font-bold border-slate-200 text-blue-600 hover:bg-white hover:text-blue-700 hover:border-blue-200 transition-all shadow-sm"
                                    onClick={handlePrint}
                                    disabled={personnel.length === 0}
                                >
                                    <Printer className="w-4 h-4" /> طباعة دفتر ٤٣
                                </Button>
                            </div>
                        </div>

                        {/* Stats */}
                        {personnel.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge className="text-sm px-4 py-1.5 rounded-xl bg-blue-600 text-white border-none shadow-md shadow-blue-100">
                                    إجمالي القوة: {toArabicNumerals(personnel.length)}
                                </Badge>
                                <Badge variant="outline" className="rounded-xl border-slate-200 bg-white px-3 py-1 text-slate-700">
                                    {selectedSubDeptName}
                                </Badge>
                                <Badge variant="outline" className="rounded-xl border-slate-200 bg-white px-3 py-1 text-slate-700">
                                    {selectedMonthLabel}
                                </Badge>
                            </div>
                        )}

                        {/* Status Legend (Matching Screenshot Style) */}
                        {personnel.length > 0 && (
                            <div className="flex flex-wrap items-center justify-start gap-3 mt-4 text-[13px] font-bold">
                                {Object.entries(STATUS_COLORS).map(([status, colors]) => (
                                    <div
                                        key={status}
                                        className="flex items-center gap-2 px-3.5 py-1.5 rounded-full shadow-sm"
                                        style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }}
                                    >
                                        <span>{STATUS_PRINT_SYMBOLS[status] || status}</span>
                                        <span className="opacity-60 font-semibold">=</span>
                                        <span>{STATUS_LABELS[status] || status}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <CardContent className="p-0">
                        {!selectedSubDept ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <Building2 className="w-16 h-16 text-slate-300" />
                                <p className="font-bold text-xl text-slate-400 text-center">اختر الجهة الفرعية لعرض البيانات</p>
                            </div>
                        ) : loading ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <div className="animate-spin w-14 h-14 border-4 border-blue-600/20 border-t-blue-600 rounded-full"></div>
                                <p className="font-bold text-xl text-slate-600 animate-pulse text-center">جاري تحميل البيانات...</p>
                            </div>
                        ) : personnel.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 space-y-5">
                                <ClipboardList className="w-16 h-16 text-slate-300" />
                                <p className="font-bold text-xl text-slate-400 text-center">لا يوجد أفراد في هذه الجهة</p>
                            </div>
                        ) : (
                            <div className="overflow-auto border-t border-slate-200 custom-scrollbar max-h-[calc(100vh-320px)] relative">
                                <style>{`
                                    .ledger43-table {
                                        border-collapse: separate;
                                        border-spacing: 0;
                                        width: max-content;
                                        min-width: 100%;
                                    }
                                    .custom-scrollbar::-webkit-scrollbar {
                                        width: 10px;
                                        height: 10px;
                                    }
                                    .custom-scrollbar::-webkit-scrollbar-track {
                                        background: #f8fafc;
                                    }
                                    .custom-scrollbar::-webkit-scrollbar-thumb {
                                        background: #cbd5e1;
                                        border-radius: 10px;
                                        border: 2px solid #f8fafc;
                                    }
                                    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                                        background: #94a3b8;
                                    }
                                    .ledger43-table th, .ledger43-table td {
                                        border-bottom: 1px solid #e2e8f0;
                                        border-left: 2px solid #cbd5e1;
                                        text-align: center;
                                        vertical-align: middle;
                                        background: white;
                                    }
                                    .ledger43-table th {
                                        background: #f1f5f9;
                                        color: #1e293b;
                                        font-weight: 900;
                                        padding: 10px 4px;
                                        font-size: 0.85rem;
                                        position: sticky;
                                        top: 0;
                                        z-index: 30;
                                        border-bottom: 2px solid #cbd5e1 !important;
                                    }
                                    .ledger43-table thead tr:nth-child(2) th {
                                        top: 41px; /* Height of the first header row */
                                        z-index: 30;
                                    }
                                    /* Sticky behavior for RTL (right instead of left) */
                                    .ledger43-table .col-serial {
                                        position: sticky;
                                        right: 0;
                                        z-index: 10;
                                        min-width: 45px;
                                        max-width: 45px;
                                        box-shadow: -1px 0 0 #e2e8f0;
                                    }
                                    .ledger43-table .col-name {
                                        position: sticky;
                                        right: 45px;
                                        z-index: 10;
                                        min-width: 250px;
                                        max-width: 250px;
                                        border-left: 2px solid #cbd5e1 !important;
                                        box-shadow: -1px 0 0 #e2e8f0;
                                        overflow: hidden;
                                        word-wrap: break-word;
                                        white-space: normal;
                                    }
                                    .ledger43-table th.col-serial, 
                                    .ledger43-table th.col-name {
                                        z-index: 40;
                                        background: #e2e8f0;
                                    }
                                    .ledger43-table tbody tr:hover td { background: #f8fafc; }
                                    .ledger43-table tbody tr:hover td.col-serial, 
                                    .ledger43-table tbody tr:hover td.col-name { 
                                        background: #f1f5f9; 
                                    }
                                    .ledger43-table .day-cell {
                                        padding: 2px;
                                        min-width: 38px;
                                        max-width: 42px;
                                        font-size: 0.75rem;
                                        font-weight: 800;
                                        cursor: default;
                                        transition: all 0.15s ease-out;
                                        border-bottom: 2px solid white;
                                    }
                                    .ledger43-table .day-cell:hover {
                                        transform: scale(1.2);
                                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                                        position: relative;
                                        z-index: 50;
                                        border-radius: 4px;
                                        outline: 2px solid currentColor;
                                        outline-offset: -1px;
                                    }
                                    .ledger43-table .total-cell {
                                        min-width: 38px;
                                        max-width: 42px;
                                        font-size: 0.8rem;
                                        transition: all 0.15s ease-out;
                                    }
                                    .ledger43-table .total-cell:hover {
                                        transform: scale(1.15);
                                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                                        position: relative;
                                        z-index: 50;
                                        border-radius: 4px;
                                        outline: 2px solid currentColor;
                                        outline-offset: -1px;
                                    }
                                    .ledger43-table .day-header {
                                        writing-mode: vertical-rl;
                                        transform: rotate(180deg);
                                        white-space: nowrap;
                                        padding: 8px 2px;
                                        font-size: 0.85rem;
                                        font-weight: 900;
                                        font-family: 'Cairo', sans-serif;
                                        min-height: 85px;
                                        height: 85px;
                                    }
                                `}</style>
                                <table className="ledger43-table">
                                    <thead>
                                        <tr>
                                            <th className="col-serial border-b-2 border-slate-300" rowSpan={2}>م</th>
                                            <th className="col-name border-b-2 border-slate-300" rowSpan={2}>الاسم</th>
                                            <th colSpan={daysInMonth} className="border-b border-slate-200 bg-[#f1f5f9] text-center py-2" style={{ borderLeft: '2px solid #cbd5e1' }}>أيام الشهر</th>
                                            <th colSpan={Object.keys(STATUS_COLORS).length} className="border-b border-slate-200 bg-[#e2e8f0] text-center py-2">تجميع الحالة</th>
                                        </tr>
                                        <tr>
                                            {Array.from({ length: daysInMonth }, (_, i) => {
                                                const [year, month] = selectedMonth.split('-').map(Number);
                                                const date = new Date(year, month - 1, i + 1);
                                                const dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
                                                return (
                                                    <th key={`head-day-${i + 1}`} className="border-b-2 border-slate-300 p-0">
                                                        <div className="flex flex-col items-center justify-between h-full min-h-[110px]">
                                                            <span className="day-header flex-1 flex items-center justify-center">{dayName}</span>
                                                            <span className="text-[12px] font-black bg-slate-200/80 w-full py-1 text-slate-800 border-t border-slate-300 text-center-im">{toArabicNumerals(i + 1)}</span>
                                                        </div>
                                                    </th>
                                                );
                                            })}
                                            {Object.entries(STATUS_COLORS).map(([status, colors], i) => (
                                                <th
                                                    key={`head-total-${status}`}
                                                    className="border-b-2 border-slate-300 text-[0.7rem] break-words leading-tight"
                                                    style={{ background: colors.bg, color: colors.text, minWidth: '38px', borderLeft: i === 0 ? '2px solid #cbd5e1' : undefined }}
                                                    title={STATUS_LABELS[status] || status}
                                                >
                                                    {STATUS_PRINT_SYMBOLS[status]}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {personnel.map((person, idx) => {
                                            const activeDaysStatuses = Array.from({ length: daysInMonth }, (_, i) => {
                                                const s = person.days[String(i + 1)];
                                                return s !== undefined ? s : 'حاضر';
                                            });
                                            const counts = activeDaysStatuses.reduce((acc, status) => {
                                                if (status) {
                                                    acc[status] = (acc[status] || 0) + 1;
                                                }
                                                return acc;
                                            }, {} as Record<string, number>);

                                            return (
                                                <tr key={person.id}>
                                                    <td className="col-serial font-bold text-sm text-slate-600">
                                                        {toArabicNumerals(idx + 1)}
                                                    </td>
                                                    <td className="col-name text-right pr-3 whitespace-nowrap">
                                                        <div
                                                            className="font-bold text-sm text-blue-700 hover:text-blue-900 cursor-pointer transition-colors"
                                                            data-action="view-person"
                                                            data-person-id={person.id}
                                                        >
                                                            {person.name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-bold">{person.rank}</div>
                                                    </td>

                                                    {activeDaysStatuses.map((status, i) => {
                                                        const colors = status ? (STATUS_COLORS[status] || STATUS_COLORS['حاضر']) : { bg: '#ffffff', text: '#94a3b8', border: '#f1f5f9' };
                                                        const symbol = status ? (STATUS_PRINT_SYMBOLS[status] || status) : '-';
                                                        return (
                                                            <td
                                                                key={`day-${i + 1}`}
                                                                className="day-cell"
                                                                style={{
                                                                    background: colors.bg,
                                                                    color: colors.text,
                                                                    borderBottomColor: colors.border,
                                                                    ...(!status ? { cursor: 'default', transform: 'none', boxShadow: 'none' } : {})
                                                                }}
                                                                title={`${person.name} — يوم ${toArabicNumerals(i + 1)}: ${status || 'لم يتم التسجيل بعد'}`}
                                                            >
                                                                {symbol}
                                                            </td>
                                                        );
                                                    })}

                                                    {Object.entries(STATUS_COLORS).map(([status, colors], i) => {
                                                        const count = counts[status] || 0;
                                                        return (
                                                            <td
                                                                key={`total-${status}`}
                                                                className="total-cell font-bold"
                                                                style={{
                                                                    background: count > 0 ? colors.bg : 'white',
                                                                    color: count > 0 ? colors.text : '#cbd5e1',
                                                                    borderLeft: i === 0 ? '2px solid #cbd5e1' : undefined
                                                                }}
                                                            >
                                                                {count > 0 ? toArabicNumerals(count) : '-'}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
