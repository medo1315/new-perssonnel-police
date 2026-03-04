import { toArabicNumerals } from '@/lib/utils';
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import statheader from '../../assets/statheader.png';
import statfoter from '../../assets/statfoter.png';
import { Printer, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Statistics {
    total: number;
    annual_leave: number;
    emergency_leave: number;
    sick_leave: number;
    special_leave: number;
    rest: number;
    absent: number;
    hospital: number;
    suspension: number;
    internal_mission: number;
    external_mission: number;
    peacekeeping_mission: number;
    internal_secondment: number;
    external_secondment: number;
    foreign_secondment: number;
    teams: number;
    actual_present: number;
    daily_mission: number;
}

interface PageProps {
    statistics: Statistics;
}

export default function DistributionReport({ statistics }: PageProps) {
    const today = new Date();

    const dayName = useMemo(() => {
        const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        return days[today.getDay()];
    }, [today]);

    const formattedDate = useMemo(() => {
        const d = today.getDate();
        const m = today.getMonth() + 1;
        const y = today.getFullYear();
        return `${toArabicNumerals(d)} / ${toArabicNumerals(m)} / ${toArabicNumerals(y)}`;
    }, [today]);

    const totalMissions = statistics.internal_mission + statistics.external_mission + statistics.peacekeeping_mission + (statistics.daily_mission || 0);
    const totalSecondments = statistics.internal_secondment + statistics.external_secondment + statistics.foreign_secondment;
    const abroadCount = statistics.total - statistics.actual_present;
    const percentage = statistics.total > 0 ? Math.round((statistics.actual_present / statistics.total) * 100) : 0;

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title="بيان يومية التشغيل" />

            {/* Navigation & Controls */}
            <div className="no-print flex justify-between items-center max-w-[210mm] mx-auto mb-8 bg-white p-4 rounded-2xl shadow-md border border-slate-200">
                <Button
                    variant="ghost"
                    className="gap-2"
                    onClick={() => window.history.back()}
                >
                    <ArrowRight className="w-4 h-4" />
                    <span>العودة للرئيسية</span>
                </Button>

                <Button
                    onClick={() => window.print()}
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-2 font-bold px-8"
                >
                    <Printer className="w-5 h-5" />
                    <span>طباعة التقرير</span>
                </Button>
            </div>

            {/* Printable Report Wrapper */}
            <div className="printable-wrapper mx-auto shadow-2xl bg-white relative"
                style={{ width: '210mm', minHeight: '297mm', padding: '0' }}>

                {/* Header Image */}
                <div className="w-full">
                    <img src={statheader} alt="Header" className="w-full object-contain" />
                </div>

                <div className="px-[12mm] pt-4 pb-[10mm]">
                    {/* Report Subtitle */}
                    <div className="w-full flex justify-center mb-10 mt-6 text-center">
                        <h2 className="text-[20px] font-bold text-center-im m-0 p-0">
                            يومية تشغيل أفراد قوة الإدارة العامة لتدريب قوات الأمن يوم {dayName} الموافق {formattedDate}م
                        </h2>
                    </div>

                    {/* Table 1: Detailed Distribution */}
                    <div className="w-full mb-12">
                        <table className="w-full border-collapse border-2 border-black text-center font-bold text-sm table-fixed mx-auto">
                            <thead>
                                <tr className="bg-white">
                                    <th className="border-2 border-black p-1 bg-gray-50 text-[11px] w-[9%] align-middle">بيان القوة</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[8%] align-middle">اجازات د.ط</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[7%] align-middle">مرضى</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[7%] align-middle">راحات</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[7%] align-middle">غياب</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[9%] align-middle leading-tight">مستشفى</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[7%] align-middle">ايقاف</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[9%] align-middle leading-tight">مأمورية</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[8%] align-middle">انتداب</th>
                                    <th className="border-2 border-black p-1 text-[11px] w-[7%] align-middle">فرق</th>
                                    <th className="border-2 border-black p-1 bg-gray-50 text-[11px] w-[10%] align-middle">الخارج</th>
                                    <th className="border-2 border-black p-1 bg-gray-50 text-[11px] w-[12%] align-middle leading-tight">الموجود فعلي</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="h-14">
                                    <td className="border-2 border-black font-black text-lg bg-gray-50 align-middle text-center">{toArabicNumerals(statistics.total)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.annual_leave + statistics.emergency_leave + statistics.special_leave)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.sick_leave)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.rest)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.absent)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.hospital)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.suspension)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(totalMissions)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(totalSecondments)}</td>
                                    <td className="border-2 border-black align-middle text-center">{toArabicNumerals(statistics.teams)}</td>
                                    <td className="border-2 border-black font-black text-lg bg-gray-50 align-middle text-center">{toArabicNumerals(abroadCount)}</td>
                                    <td className="border-2 border-black font-black text-lg bg-gray-50 align-middle text-center">{toArabicNumerals(statistics.actual_present)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Personnel Power Summary Title */}
                    <div className="w-full flex justify-center mb-8 mt-6 text-center">
                        <h3 className="text-xl font-bold m-0 p-0">قوة الافراد</h3>
                    </div>

                    {/* Table 2: Summary Power */}
                    <div className="w-full mb-20">
                        <table className="w-[85%] border-collapse border-2 border-black text-center font-bold text-base table-fixed mx-auto">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="border-2 border-black p-3 w-1/4 align-middle">أصل القوة</th>
                                    <th className="border-2 border-black p-3 w-1/4 align-middle">الحضور</th>
                                    <th className="border-2 border-black p-3 w-1/4 align-middle">الخوارج</th>
                                    <th className="border-2 border-black p-3 w-1/4 align-middle">النسبة المئوية</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="h-16">
                                    <td className="border-2 border-black font-black text-xl align-middle text-center">{toArabicNumerals(statistics.total)}</td>
                                    <td className="border-2 border-black font-black text-xl align-middle text-center">{toArabicNumerals(statistics.actual_present)}</td>
                                    <td className="border-2 border-black font-black text-xl align-middle text-center">{toArabicNumerals(abroadCount)}</td>
                                    <td className="border-2 border-black font-black text-xl align-middle text-center">{toArabicNumerals(percentage)}%</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>


                </div>

                {/* Footer Image - Centered, slightly smaller, and moved up */}
                <div className="w-full mt-10 mb-8 flex justify-center no-print-footer-fix">
                    <img src={statfoter} alt="Footer" className="w-[85%] object-contain" />
                </div>

                {/* Inline CSS for Printing */}
                <style dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        body { 
                            background-color: white !important; 
                            color: black !important;
                            -webkit-print-color-adjust: exact !important; 
                            print-color-adjust: exact !important; 
                        }
                        * { color: black !important; -webkit-text-fill-color: black !important; }
                        h2, h3, th, td, span, p { color: black !important; -webkit-text-fill-color: black !important; }
                        .no-print { display: none !important; }
                        .no-print-bg { background-color: transparent !important; padding: 0 !important; }
                        .printable-wrapper { box-shadow: none !important; margin: 0 !important; padding: 0 !important; width: 100% !important; border: none !important; min-height: 297mm !important; }
                        @page { margin: 0; size: portrait; }
                        .no-print-footer-fix { margin-top: 20mm !important; margin-bottom: 20mm !important; }
                    }
                    .printable-wrapper {
                        background-color: white;
                    }
                ` }} />
            </div>
        </div>
    );
}
