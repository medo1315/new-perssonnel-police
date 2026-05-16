import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Users, Search, Filter, Download, Printer } from 'lucide-react';
import { ReactSelect } from '@/components/ui/react-select-wrapper';
import * as XLSX from 'xlsx';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { COURSE_TYPE_NAMES } from '@/types/course-types';
import { route } from 'ziggy-js';

interface ViewMembersDialogProps {
    isOpen: boolean;
    onClose: () => void;
    team: any;
    members: any[];
    renderAction?: (member: any) => React.ReactNode;
    subtitle?: string;
    theme?: 'blue' | 'green' | 'slate';
}

export function ViewMembersDialog({
    isOpen,
    onClose,
    team,
    members,
    renderAction,
    subtitle = "عرض والبحث في قائمة الأفراد المنضمين لهذه الفرقة",
    theme = 'blue'
}: ViewMembersDialogProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [resultFilter, setResultFilter] = useState('all');
    const [departmentFilter, setDepartmentFilter] = useState('all');

    const uniqueResults = useMemo(() => {
        const results = new Set(members.map((m: any) => m.result || 'لم ترصد النتيجة'));
        return Array.from(results);
    }, [members]);

    const uniqueDepartments = useMemo(() => {
        const depts = new Set(members.map((m: any) => m.sub_department?.name || 'غير محدد'));
        return Array.from(depts).filter(Boolean);
    }, [members]);

    const filteredMembers = members.filter((m: any) => {
        const term = searchQuery.toLowerCase();
        const matchesSearch = (m.name || '').toLowerCase().includes(term) ||
            (m.rank?.title || '').toLowerCase().includes(term) ||
            String(m.police_number || '').includes(term);

        const mResult = m.result || 'لم ترصد النتيجة';
        const matchesResult = resultFilter === 'all' || mResult === resultFilter;

        const mDept = m.sub_department?.name || 'غير محدد';
        const matchesDept = departmentFilter === 'all' || mDept === departmentFilter;

        return matchesSearch && matchesResult && matchesDept;
    });

    const getThemeClasses = () => {
        switch (theme) {
            case 'green': return 'from-emerald-600 to-green-700 header-text-white shadow-green-900/20';
            case 'slate': return 'from-slate-700 to-slate-800 header-text-white shadow-slate-900/20';
            default: return 'from-blue-600 to-indigo-700 header-text-white shadow-blue-900/20';
        }
    };

    const getThemeButtonClasses = () => {
        switch (theme) {
            case 'green': return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-600 hover:text-white dark:bg-green-900/30 dark:border-green-800/50 dark:hover:bg-green-600';
            case 'slate': return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-700 hover:text-white dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-600';
            default: return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white dark:bg-blue-900/30 dark:border-blue-800/50 dark:hover:bg-blue-600';
        }
    };

    const handleExport = () => {
        // Prepare data for Excel
        const exportData = filteredMembers.map((member: any, index: number) => ({
            'م': index + 1,
            'الدرجة': member.rank?.title || '',
            'الاسم': member.name,
            'الجهة': member.sub_department?.name || 'غير محدد',
            'النتيجة': member.result || 'لم ترصد النتيجة',
            'تاريخ الابتداء': member.pivot?.start_date || team?.start_date || '',
            'تاريخ الانتهاء': member.pivot?.end_date || team?.end_date || ''
        }));

        // Create workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(exportData);

        // Ensure RTL support in Excel
        worksheet['!dir'] = 'rtl';

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'أفراد الفرقة');

        const teamName = team ? (COURSE_TYPE_NAMES[team.type] || team.name || 'فرقة') : 'فرقة';

        // Write file and download
        XLSX.writeFile(workbook, `أفراد_${teamName.replace(/\s+/g, '_')}.xlsx`);
    };

    const handlePrint = () => {
        const headers = ['م', 'الدرجة', 'الاسم', 'الجهة', 'النتيجة', 'تاريخ الابتداء', 'تاريخ الانتهاء'];
        const headerRow = headers.map(h => `<th style="border:1px solid #ccc;padding:8px;background:#f0f0f0;font-weight:bold">${h}</th>`).join('');
        const bodyRows = filteredMembers.map((member: any, idx: number) =>
            `<tr>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${toArabicNumerals(idx + 1)}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${member.rank?.title || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:right">${member.name || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${member.sub_department?.name || 'غير محدد'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center">${member.result || 'لم ترصد النتيجة'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-size:14px;font-weight:bold">${formatDateArabic(member.pivot?.start_date || team?.start_date || '')}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-size:14px;font-weight:bold">${formatDateArabic(member.pivot?.end_date || team?.end_date || '')}</td>
            </tr>`
        ).join('');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const teamName = team ? (COURSE_TYPE_NAMES[team.type] || team.name || 'الفرقة') : 'الفرقة';
            const pageTitle = `أفراد ${teamName}`;
            printWindow.document.write(`<html dir="rtl"><head><title>${pageTitle}</title></head><body style="font-family:Arial,sans-serif"><h2 style="text-align:center">${pageTitle}</h2><table style="width:100%;border-collapse:collapse;margin-top:16px"><thead><tr>${headerRow}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`);
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 250);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent 
                className="w-[70vw] sm:max-w-4xl xl:max-w-6xl rounded-[1rem] border-none shadow-2xl p-0 flex flex-col max-h-[95vh] overflow-hidden bg-slate-50 dark:bg-slate-900"
                style={{ fontFamily: '"Cairo", sans-serif' }}
            >
                <div className={`bg-gradient-to-l ${getThemeClasses()} p-5 text-white text-right shrink-0 relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-84 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none"></div>

                    <div className="relative z-10">
                        <DialogTitle className="flex items-center justify-between mb-2 tracking-tight">
                            <div className="pr-10 flex flex-col gap-1 text-right max-w-[80%]">
                                <span className="text-3xl font-extrabold leading-tight">أفراد الفرقة</span>
                                <span className="text-xl font-bold opacity-90 leading-snug truncate">
                                    {team ? (COURSE_TYPE_NAMES[team.type] || team.name || '') : ''}
                                </span>
                            </div>
                            <div className="p-3 bg-white/20 text-white rounded-2xl backdrop-blur-sm shadow-sm ring-1 ring-white/20 shrink-0 ml-2">
                                <Users className="w-8 h-8" />
                            </div>
                        </DialogTitle>
                        <DialogDescription className="text-white/80 text-sm font-medium pr-10 pt-1">
                            {subtitle}
                        </DialogDescription>
                    </div>
                </div>

                <div className="pt-4 px-4 flex flex-col flex-1 min-h-0 relative z-10 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-xl">
                    <div className="flex flex-col md:flex-row gap-4 mx-1 mb-4">
                        <div className="relative flex-1">
                            <Input
                                placeholder="ابحث بالاسم، الدرجة، أو رقم الشرطة..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="text-right h-12 rounded-2xl border-slate-300 dark:border-slate-800/60 bg-white/80 dark:bg-slate-950/50 backdrop-blur-md focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-base font-medium transition-all hover:bg-white dark:hover:bg-slate-900"
                            />

                        </div>

                        {(uniqueResults.length > 0 || uniqueDepartments.length > 0) && (
                            <div className="flex overflow-x-visible shrink-0 pb-1 gap-4">
                                {uniqueResults.length > 0 && (
                                    <div className="relative shrink-0 w-[200px] group">
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 p-1.5 rounded-lg z-10 transition-transform group-hover:scale-110">
                                            <Filter className="w-4 h-4" />
                                        </div>
                                        <ReactSelect
                                            isRtl={true}
                                            options={[
                                                { value: 'all', label: 'كل النتائج' },
                                                ...uniqueResults.map(res => ({ value: res as string, label: res as string }))
                                            ]}
                                            value={resultFilter}
                                            onChange={(val: any) => setResultFilter(val || 'all')}
                                            placeholder="كل النتائج"
                                            styles={{
                                                control: (base: any) => ({
                                                    ...base,
                                                    minHeight: '48px',
                                                    borderRadius: '16px',
                                                    borderColor: 'rgba(159, 160, 161, 0.6)',
                                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                                    paddingRight: '40px',
                                                    fontWeight: '700',
                                                    fontSize: '0.875rem',
                                                    fontFamily: '"Cairo", sans-serif'
                                                }),
                                                menu: (base: any) => ({
                                                    ...base,
                                                    fontFamily: '"Cairo", sans-serif'
                                                }),
                                                option: (base: any) => ({
                                                    ...base,
                                                    fontFamily: '"Cairo", sans-serif'
                                                })
                                            }}
                                        />
                                    </div>
                                )}

                                {uniqueDepartments.length > 0 && (
                                    <div className="relative shrink-0 w-[240px] group">
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 p-1.5 rounded-lg z-10 transition-transform group-hover:scale-110">
                                            <Filter className="w-4 h-4" />
                                        </div>
                                        <ReactSelect
                                            isRtl={true}
                                            options={[
                                                { value: 'all', label: 'كل الجهات' },
                                                ...uniqueDepartments.map(dept => ({ value: dept as string, label: dept as string }))
                                            ]}
                                            value={departmentFilter}
                                            onChange={(val: any) => setDepartmentFilter(val || 'all')}
                                            placeholder="كل الجهات"
                                            styles={{
                                                control: (base: any) => ({
                                                    ...base,
                                                    minHeight: '48px',
                                                    borderRadius: '16px',
                                                    borderColor: 'rgba(159, 160, 161, 0.6)',
                                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                                    paddingRight: '40px',
                                                    fontWeight: '700',
                                                    fontSize: '0.875rem',
                                                    fontFamily: '"Cairo", sans-serif'
                                                }),
                                                menu: (base: any) => ({
                                                    ...base,
                                                    fontFamily: '"Cairo", sans-serif'
                                                }),
                                                option: (base: any) => ({
                                                    ...base,
                                                    fontFamily: '"Cairo", sans-serif'
                                                })
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="overflow-auto flex-1 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-950 shadow-sm relative mx-1 mb-4 custom-scrollbar">
                        <table className="w-full text-right text-sm border-separate border-spacing-0 whitespace-nowrap min-w-[600px]">
                            <thead className="bg-slate-50/95 dark:bg-slate-900/95 sticky top-0 z-10 backdrop-blur-xl">
                                <tr>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 w-16 text-center border-b border-slate-200/60 dark:border-slate-800/60 rounded-tr-xl">م</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60">الدرجة / الاسم</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60 text-center-im">تاريخ الابتداء</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60 text-center-im">تاريخ الانتهاء</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60 text-center-im">الجهة</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60 text-center-im">النتيجة</th>
                                    {renderAction && (
                                        <th className="p-4 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/60 text-center-im w-28 rounded-tl-xl">إجراءات</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100/80 dark:divide-slate-800/50">
                                {filteredMembers.map((member: any, index: number) => (
                                    <tr key={member.id} className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors group">
                                        <td className=" text-center">
                                            <div className="font-bold text-slate-500 dark:text-slate-400 inline-flex">
                                                {toArabicNumerals(index + 1)}
                                            </div>
                                        </td>
                                        <td className="">
                                            <a href={route('personnel.view', member.id)} className="font-bold text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center">
                                                {/* <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center text-slate-600 dark:text-slate-400 text-[15px] shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300">
                                                    {member.rank?.title?.charAt(0) || 'ف'}
                                                </div> */}
                                                <span className="text-[17px] leading-tight flex-1 font-black">{member.rank?.title || ''} / {member.name}</span>
                                            </a>
                                        </td>
                                        <td className=" text-center-im font-bold text-[15px]">
                                            {formatDateArabic(member.pivot?.start_date || team?.start_date || '-')}
                                        </td>
                                        <td className=" text-center-im font-bold text-[15px]">
                                            {formatDateArabic(member.pivot?.end_date || team?.end_date || '-')}
                                        </td>
                                        <td className=" text-center-im">
                                            <span className="text-[15px] text-slate-700 dark:text-slate-300 font-bold">
                                                {member.sub_department?.name || 'غير محدد'}
                                            </span>
                                        </td>
                                        <td className=" text-center-im">
                                            <span className={`inline-flex items-center px-4 py-1.5 rounded-xl text-[12px] font-bold shadow-sm ${member.result
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                                                : 'bg-amber-50 text-amber-700 border border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                                                }`}>
                                                {member.result || 'لم ترصد النتيجة'}
                                            </span>
                                        </td>

                                        {renderAction && (
                                            <td className=" text-center-im">
                                                {renderAction(member)}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {filteredMembers.length === 0 && (
                                    <tr>
                                        <td colSpan={renderAction ? 6 : 5} className="p-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-slate-400 gap-3">
                                                <Search className="w-8 h-8 opacity-20" />
                                                <span className="font-bold">
                                                    {members.length === 0 ? 'لا يوجد أفراد في هذه الفرقة' : 'لا توجد نتائج مطابقة للبحث'}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <DialogFooter className="p-5 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-md shrink-0 flex items-center justify-between gap-3 rounded-b-[2rem]">
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={handleExport}
                            className="px-6 rounded-2xl h-12 shadow-sm transition-all font-bold active:scale-95 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
                        >
                            <Download className="w-5 h-5" />
                            تصدير Excel ({filteredMembers.length})
                        </Button>
                        <Button
                            onClick={handlePrint}
                            className="px-6 rounded-2xl h-12 shadow-sm transition-all font-bold active:scale-95 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 text-white flex items-center gap-2"
                        >
                            <Printer className="w-5 h-5" />
                            طباعة ({filteredMembers.length})
                        </Button>
                    </div>
                    {/* <Button variant="outline" onClick={onClose} className="px-12 rounded-2xl h-12 border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:bg-slate-200/50 dark:hover:bg-slate-800 font-bold text-slate-600 dark:text-slate-300 active:scale-95 bg-white dark:bg-slate-950">
                        إغلاق
                    </Button> */}
                </DialogFooter>
            </DialogContent>
            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: rgba(148, 163, 184, 0.3);
                    border-radius: 20px;
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: rgba(71, 85, 105, 0.5);
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: rgba(148, 163, 184, 0.5);
                }
            `}} />
        </Dialog>
    );
}
