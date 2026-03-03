import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import Select from 'react-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    FileText, ArrowRight, ArrowLeft, Download, Printer,
    CheckCircle2, XCircle, Users, Layers, UserX
} from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { COURSE_TYPE_NAMES } from '@/types/course-types';

interface Props {
    allTeams: any[];
}

type ActiveTab = 'completed' | 'notCompleted' | 'absent';

export default function TeamsReport({ allTeams }: Props) {
    const [step, setStep] = useState<1 | 2>(1);
    const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([]);
    const [activeTab, setActiveTab] = useState<ActiveTab>('completed');

    const [teams, setTeams] = useState<any[]>([]);
    const [completedPersonnel, setCompletedPersonnel] = useState<any[]>([]);
    const [notCompletedPersonnel, setNotCompletedPersonnel] = useState<any[]>([]);
    const [absentPersonnel, setAbsentPersonnel] = useState<any[]>([]);
    const [loadingReport, setLoadingReport] = useState(false);

    // Export helpers
    const handleExportCsv = (data: any[], columns: { title: string; getValue: (row: any) => string }[], filename: string) => {
        const BOM = '\uFEFF';
        const header = columns.map(c => `"${c.title}"`).join(',');
        const rows = data.map((row, idx) =>
            columns.map(c => {
                const val = c.getValue(row).replace(/"/g, '""');
                return `"${val}"`;
            }).join(',')
        );
        const csv = BOM + [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const getExportColumns = (isAbsent: boolean) => {
        const base = [
            { title: 'م', getValue: (_: any, i?: number) => String((i ?? 0) + 1) },
            { title: 'الدرجة', getValue: (r: any) => r.rank?.title || '-' },
            { title: 'الاسم', getValue: (r: any) => r.name || '-' },
            { title: 'رقم الشرطة', getValue: (r: any) => String(r.police_number || '-') },
            { title: 'الجهة', getValue: (r: any) => r.sub_department?.name || '-' },
        ];
        if (isAbsent) return base;
        return [
            ...base,
            ...teams.map(ct => ({
                title: ct.name,
                getValue: (r: any) => {
                    const matched = r.teams?.find((t: any) => t.type === ct.name);
                    const start = matched?.start_date ? new Date(matched.start_date).toLocaleDateString('ar-EG') : '';
                    const end = matched?.end_date ? new Date(matched.end_date).toLocaleDateString('ar-EG') : '';
                    const dateStr = start && end ? ` (${start} - ${end})` : '';

                    if (matched?.pivot?.result) return `أتم - ${matched.pivot.result}${dateStr}`;
                    if (matched) return `ملتحق - لم ترصد${dateStr}`;
                    return 'لم يحضر';
                }
            })),
        ];
    };

    const exportCurrentTab = () => {
        const isAbsent = activeTab === 'absent';
        const cols = getExportColumns(isAbsent);
        const colsWithIndex = cols.map(c => ({
            ...c,
            getValue: (r: any, i?: number) => (c as any).getValue(r, i),
        }));
        const data = current.data.map((row: any, idx: number) => {
            return colsWithIndex.map(c => c.getValue(row, idx)).join('|||');
        });
        // Rebuild with index
        const exportCols = colsWithIndex.map(c => ({ title: c.title, getValue: (row: any) => '' }));
        handleExportCsv(
            current.data,
            cols.map((c, ci) => ({
                title: c.title,
                getValue: (r: any) => {
                    if (ci === 0) return String(current.data.indexOf(r) + 1);
                    return c.getValue(r);
                }
            })),
            `تقرير_${current.label}`
        );
    };

    const handlePrint = () => {
        const isAbsent = activeTab === 'absent';
        const cols = getExportColumns(isAbsent);
        const headerRow = cols.map(c => `<th style="border:1px solid #ccc;padding:8px;background:#f0f0f0;font-weight:bold">${c.title}</th>`).join('');
        const bodyRows = current.data.map((row: any, idx: number) =>
            `<tr>${cols.map((c, ci) => {
                const val = ci === 0 ? String(idx + 1) : c.getValue(row);
                return `<td style="border:1px solid #ccc;padding:6px;text-align:center">${val}</td>`;
            }).join('')}</tr>`
        ).join('');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html dir="rtl"><head><title>طباعة - ${current.label}</title></head><body style="font-family:Arial,sans-serif"><h2 style="text-align:center">${current.label}</h2><table style="width:100%;border-collapse:collapse;margin-top:16px"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`);
            printWindow.document.close();
            printWindow.print();
        }
    };

    const teamOptions = (allTeams || []).map(team => ({
        value: team.id,
        label: team.name,
    }));

    const selectedOptions = teamOptions.filter(opt => selectedTeamIds.includes(opt.value));

    const handleSelectChange = (selected: any) => {
        setSelectedTeamIds(selected ? selected.map((s: any) => s.value) : []);
    };

    const handleNext = async () => {
        if (selectedTeamIds.length === 0) return;
        setLoadingReport(true);
        try {
            const params = selectedTeamIds.map(id => `team_ids[]=${id}`).join('&');
            const response = await fetch(route('teams.report-data') + `?${params}`, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'include'
            });
            const data = await response.json();
            setTeams(data.teams || []);
            setCompletedPersonnel(data.completedPersonnel || []);
            setNotCompletedPersonnel(data.notCompletedPersonnel || []);
            setAbsentPersonnel(data.absentPersonnel || []);
            setActiveTab('completed');
            setStep(2);
        } catch (err) {
            console.error('Error fetching report:', err);
        } finally {
            setLoadingReport(false);
        }
    };

    const handleBackToSelection = () => setStep(1);

    const tableColumns = [
        {
            title: 'م', data: 'id', className: 'text-center font-bold w-12',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank.title', className: 'font-bold text-blue-800 dark:text-blue-300',
            render: (data: any) => data || '-',
        },
        {
            title: 'الاسم', data: 'name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold',
            render: (data: any) => data?.name || '-',
        },
        // Dynamic per-team columns
        ...teams.map(courseType => ({
            title: courseType.name,
            data: 'teams',
            className: 'text-center min-w-[140px]',
            render: (personTeams: any[], type: string) => {
                const typeName = courseType.name;
                const matchedTeam = personTeams?.find((t: any) => t.type === typeName);
                const hasResult = !!(matchedTeam?.pivot?.result);
                const enrolled = !!matchedTeam;

                if (type === 'export' || type === 'print') {
                    // Clean text for Excel/Print
                    if (hasResult) return `أتم - ${matchedTeam.pivot.result}`;
                    if (enrolled) return 'ملتحق - لم ترصد';
                    return 'لم يحضر';
                }

                // HTML for display
                if (hasResult) {
                    const start = matchedTeam.start_date ? new Date(matchedTeam.start_date).toLocaleDateString('ar-EG') : '';
                    const end = matchedTeam.end_date ? new Date(matchedTeam.end_date).toLocaleDateString('ar-EG') : '';
                    const dateStr = start && end ? `<div class="text-[9px] text-slate-400 mt-0.5">${start} ← ${end}</div>` : '';
                    return `<div class="px-2 py-1.5 rounded-lg border bg-green-50 border-green-200">
                        <div class="text-[11px] font-bold text-green-700">✅ ${matchedTeam.pivot.result}</div>${dateStr}
                    </div>`;
                } else if (enrolled) {
                    const start = matchedTeam.start_date ? new Date(matchedTeam.start_date).toLocaleDateString('ar-EG') : '';
                    const end = matchedTeam.end_date ? new Date(matchedTeam.end_date).toLocaleDateString('ar-EG') : '';
                    const dateStr = start && end ? `<div class="text-[9px] text-slate-400 mt-0.5">${start} ← ${end}</div>` : '';
                    return `<div class="px-2 py-1.5 rounded-lg border bg-yellow-50 border-yellow-200">
                        <div class="text-[11px] font-bold text-yellow-700">⏳ لم ترصد</div>${dateStr}
                    </div>`;
                } else {
                    return `<div class="px-2 py-1.5 rounded-lg border bg-red-50 border-red-200">
                        <div class="text-[11px] font-bold text-red-700">❌ لم يحضر</div>
                    </div>`;
                }
            }
        })),
    ];

    const absentColumns = [
        {
            title: 'م', data: 'id', className: 'text-center font-bold w-12',
            render: (_: any, __: any, ___: any, meta: any) => toArabicNumerals(meta.row + 1), orderable: false,
        },
        {
            title: 'الدرجة', data: 'rank.title', className: 'font-bold text-blue-800 dark:text-blue-300',
            render: (data: any) => data || '-',
        },
        {
            title: 'الاسم', data: 'name', className: 'font-bold min-w-[200px]',
            render: (data: string, _type: any, row: any) => `
                <div class="flex flex-col">
                    <span class="text-blue-700 hover:text-blue-900 cursor-pointer transition-colors" data-person-id="${row.id}" data-action="view-name">${data}</span>
                    <span class="text-[10px] text-slate-400 font-normal">رقم الشرطة: ${toArabicNumerals(row.police_number)}</span>
                </div>`
        },
        {
            title: 'الجهة', data: 'sub_department', className: 'text-center font-semibold',
            render: (data: any) => data?.name || '-',
        },
    ];

    const handleTableClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const nameSpan = target.closest('[data-action="view-name"]');
        if (nameSpan) {
            const personId = nameSpan.getAttribute('data-person-id');
            if (personId) router.visit(`/personnel/view/${personId}`);
        }
    };

    const tabConfig = {
        completed: { label: 'أتموا الفرق', icon: CheckCircle2, color: 'green', data: completedPersonnel, columns: tableColumns, gradient: 'from-green-50 to-white dark:from-green-900/10 dark:to-slate-800', bgLight: '#f0fdf4', bgActive: '#dcfce7', textColor: '#15803d', borderColor: '#bbf7d0', btnBg: '#16a34a', badgeBg: '#dcfce7', ringColor: 'rgba(34,197,94,0.3)' },
        notCompleted: { label: 'لم يتموا الفرق', icon: XCircle, color: 'red', data: notCompletedPersonnel, columns: tableColumns, gradient: 'from-red-50 to-white dark:from-red-900/10 dark:to-slate-800', bgLight: '#fef2f2', bgActive: '#fee2e2', textColor: '#b91c1c', borderColor: '#fecaca', btnBg: '#dc2626', badgeBg: '#fee2e2', ringColor: 'rgba(239,68,68,0.3)' },
        absent: { label: 'لم يحضروا الفرق', icon: UserX, color: 'orange', data: absentPersonnel, columns: absentColumns, gradient: 'from-orange-50 to-white dark:from-orange-900/10 dark:to-slate-800', bgLight: '#fff7ed', bgActive: '#ffedd5', textColor: '#c2410c', borderColor: '#fed7aa', btnBg: '#ea580c', badgeBg: '#ffedd5', ringColor: 'rgba(249,115,22,0.3)' },
    };

    const current = tabConfig[activeTab];
    const CurrentIcon = current.icon;
    const totalPersonnel = completedPersonnel.length + notCompletedPersonnel.length + absentPersonnel.length;

    return (
        <DashboardLayout>
            <Head title="تقرير أفراد الفرق" />

            <div className="space-y-6" dir="rtl" onClick={step === 2 ? handleTableClick : undefined}>
                <PageGradientHeader title="تقرير أفراد الفرق" description="تقرير مفصل بأفراد الفرق المختارة">
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <h1 className="text-3xl text-white font-bold">تقرير أفراد الفرق</h1>
                            <p className="text-blue-100">
                                {step === 1 ? 'الخطوة ١: اختر الفرق المطلوبة' : `إجمالي الأفراد: ${toArabicNumerals(totalPersonnel)} فرد`}
                            </p>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20">
                            <FileText className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* Step Indicator */}
                <div className="flex items-center justify-center gap-4">
                    <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all font-bold text-sm ${step === 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 cursor-pointer hover:bg-blue-200'}`}
                        onClick={step === 2 ? handleBackToSelection : undefined}>
                        <Layers className="w-4 h-4" />
                        <span>اختيار الفرق</span>
                    </div>
                    <div className="w-12 h-0.5 bg-slate-200 dark:bg-slate-700" />
                    <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all font-bold text-sm ${step === 2 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}`}>
                        <Users className="w-4 h-4" />
                        <span>عرض النتائج</span>
                    </div>
                </div>

                {/* ==================== STEP 1 ==================== */}
                {step === 1 && (
                    <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 rounded-[2rem]">
                        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l from-blue-50 to-white dark:from-blue-900/10 dark:to-slate-800">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Button variant="outline" size="sm" onClick={() => router.visit(route('teams.index'))} className="rounded-xl border-slate-200 gap-2 h-10">
                                        <ArrowRight className="w-4 h-4" /><span>العودة للفرق</span>
                                    </Button>
                                    <Button onClick={handleNext} disabled={selectedTeamIds.length === 0 || loadingReport} className="bg-blue-600 hover:bg-blue-700 rounded-xl gap-2 h-10 px-6 shadow-lg shadow-blue-500/20 disabled:opacity-50">
                                        {loadingReport ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><span>التالي</span><ArrowLeft className="w-4 h-4" /></>}
                                    </Button>
                                </div>
                                <div className="flex items-center gap-3">
                                    {selectedTeamIds.length > 0 && (
                                        <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-base px-4 py-1.5 rounded-xl">
                                            {toArabicNumerals(selectedTeamIds.length)} فرقة محددة
                                        </Badge>
                                    )}
                                    <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                        <Layers className="w-6 h-6 text-blue-600" /> اختر الفرق
                                    </CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="max-w-2xl mx-auto">
                                <Select
                                    isMulti options={teamOptions} value={selectedOptions} onChange={handleSelectChange}
                                    placeholder="اختر الفرق..." noOptionsMessage={() => 'لا توجد فرق'}
                                    isSearchable closeMenuOnSelect={false} isRtl
                                    menuPortalTarget={document.body} menuPosition="fixed"
                                    styles={{
                                        control: (base, state) => ({ ...base, minHeight: '48px', borderRadius: '12px', borderColor: state.isFocused ? '#3b82f6' : '#e2e8f0', boxShadow: state.isFocused ? '0 0 0 2px rgba(59,130,246,0.2)' : 'none', '&:hover': { borderColor: '#3b82f6' }, fontSize: '14px', zIndex: 1000, padding: '2px 8px' }),
                                        valueContainer: (base) => ({ ...base, padding: '4px 8px', gap: '4px' }),
                                        input: (base) => ({ ...base, margin: '0', padding: '0' }),
                                        multiValue: (base) => ({ ...base, backgroundColor: '#dbeafe', borderRadius: '8px', padding: '2px 4px', margin: '2px' }),
                                        multiValueLabel: (base) => ({ ...base, color: '#1d4ed8', fontWeight: 700, fontSize: '13px', padding: '2px 6px' }),
                                        multiValueRemove: (base) => ({ ...base, color: '#3b82f6', borderRadius: '6px', padding: '0 4px', '&:hover': { backgroundColor: '#bfdbfe', color: '#1e40af' } }),
                                        menu: (base) => ({ ...base, borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', zIndex: 50 }),
                                        menuList: (base) => ({ ...base, maxHeight: '300px' }),
                                        option: (base, state) => ({ ...base, backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#eff6ff' : 'white', color: state.isSelected ? 'white' : '#1e293b', fontWeight: 600, fontSize: '14px', padding: '10px 16px', cursor: 'pointer' }),
                                        placeholder: (base) => ({ ...base, color: '#94a3b8', fontWeight: 600 }),
                                        indicatorsContainer: (base) => ({ ...base, padding: '0 4px' }),
                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                    }}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* ==================== STEP 2 ==================== */}
                {step === 2 && (
                    <>
                        {/* Selected Teams Bar */}
                        <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md dark:bg-slate-900/80 rounded-2xl">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <Button variant="outline" size="sm" onClick={handleBackToSelection} className="rounded-xl border-slate-200 gap-2 h-9">
                                        <ArrowRight className="w-4 h-4" /><span>تعديل الاختيار</span>
                                    </Button>
                                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">الفرق:</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {teams.map(team => (
                                            <Badge key={team.id} className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800 px-2.5 py-1 text-xs font-bold rounded-lg">
                                                {team.name}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Stat Cards as Tab Selectors */}
                        <div className="grid grid-cols-3 gap-4">
                            {(Object.entries(tabConfig) as [ActiveTab, typeof current][]).map(([key, tab]) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === key;
                                return (
                                    <div
                                        key={key}
                                        onClick={() => setActiveTab(key)}
                                        className="cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200"
                                        style={{
                                            backgroundColor: isActive ? tab.bgActive : tab.bgLight,
                                            borderColor: isActive ? tab.borderColor : 'transparent',
                                            boxShadow: isActive ? `0 0 0 4px ${tab.ringColor}` : 'none',
                                            transform: isActive ? 'scale(1.02)' : 'scale(1)',
                                        }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-3xl font-black" style={{ color: tab.textColor }}>
                                                {toArabicNumerals(tab.data.length)}
                                            </span>
                                            <Icon className="w-8 h-8" style={{ color: tab.textColor, opacity: isActive ? 1 : 0.5 }} />
                                        </div>
                                        <p className="mt-2 font-bold text-sm" style={{ color: tab.textColor }}>{tab.label}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Active Table */}
                        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-[2rem]">
                            <CardHeader className={`border-b border-slate-100 dark:border-slate-800 pb-5 bg-gradient-to-l ${current.gradient}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Button variant="default" size="sm" className="rounded-xl gap-2 h-10 px-4 text-white" style={{ backgroundColor: current.btnBg }}
                                            onClick={exportCurrentTab}>
                                            <Download className="w-4 h-4" /><span>إكسيل</span>
                                        </Button>
                                        <Button variant="default" size="sm" className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 rounded-xl gap-2 h-10 px-4"
                                            onClick={handlePrint}>
                                            <Printer className="w-4 h-4" /><span>طباعة</span>
                                        </Button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge className="text-lg px-4 py-1 rounded-xl" style={{ backgroundColor: current.badgeBg, color: current.textColor }}>
                                            {toArabicNumerals(current.data.length)} فرد
                                        </Badge>
                                        <CardTitle className="text-xl font-bold flex items-center gap-2" style={{ color: current.textColor }}>
                                            <CurrentIcon className="w-6 h-6" />
                                            {current.label}
                                        </CardTitle>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {current.data.length > 0 ? (
                                    <CustomDataTable
                                        key={activeTab}
                                        data={current.data}
                                        columns={current.columns}
                                        options={{ pageLength: 25, ordering: true } as any}
                                    />
                                ) : (
                                    <div className="text-center py-12 text-slate-400">
                                        <CurrentIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                        <p className="font-bold">لا يوجد أفراد في هذه الفئة</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
