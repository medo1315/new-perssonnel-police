import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';
import logoP from '../../assets/logoP.png';
import Picture2 from '../../assets/Picture2.jpg';
import './persons/PrintStyles.css'; // Reuse existing print styles
import { Printer, ArrowRight, X } from 'lucide-react';
import { Department } from '@/types';

interface Personnel {
    id: number;
    name: string;
    police_number: string;
    rank?: string;
    department?: string;
    sub_department?: string;
    birth_date?: string;
    hire_date?: string;
    decision?: string;
    actual_years_of_service?: string;
    years_of_service_30_6?: string;
    [key: string]: any; // For eval_YYYY columns
}

interface PageProps {
    personnel: Personnel[];
    lastThreeYears: number[];
    print_settings?: Department;
}

export default function EvaluationReport({ personnel, lastThreeYears, print_settings }: PageProps) {

    const todayDate = useMemo(() => formatDateArabic(new Date()), []);

    const handlePrint = () => {
        window.print();
    };





    return (
        <div className="min-h-screen bg-white p-4 sm:p-8 no-print-bg" dir="rtl">
            <Head title="تقرير التقييمات المستحقة" />

            <div className="no-print flex justify-center gap-4 mb-10">
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <Printer className="w-5 h-5" />
                    <span>طباعة الكشف</span>
                </button>

                <button
                    onClick={() => window.close()}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <X className="w-5 h-5" />
                    <span>إغلاق</span>
                </button>
            </div>

            <div className={`printable-wrapper active-report mx-auto bg-white`}
                style={{ width: '297mm', minHeight: '210mm', position: 'relative' }}> {/* A4 Landscape */}

                {/* Watermark removed as per request for plain white page */}

                <div className="report-content"
                    style={{ padding: '10mm', boxSizing: 'border-box', backgroundColor: '#ffffff' }}>

                    <div className="report-header flex justify-between items-center mb-12 border-b-2 border-black pb-4">
                        <div className="text-right w-1/4">
                            {print_settings?.header_right_type === 'text' && (
                                <span className="font-bold text-lg">{print_settings.header_right_content}</span>
                            )}
                            {print_settings?.header_right_type === 'image' && print_settings?.header_right_content && (
                                <img src={`/storage/${print_settings.header_right_content}`} alt="right logo" className="h-32 w-auto object-contain print-logo-sharp" />
                            )}
                        </div>
                        <div className="text-center flex-1">
                            {print_settings?.header_center_text && (
                                <p className="text-base font-bold text-gray-700 mb-1">{print_settings.header_center_text}</p>
                            )}
                            <h1 className="text-3xl font-black">قائمة الأفراد المستحقين للتقييم السنوي لعام {toArabicNumerals(new Date().getFullYear())}</h1>
                        </div>
                        <div className="text-left w-1/4 flex justify-end">
                            {print_settings?.header_left_type === 'text' && (
                                <span className="font-bold text-lg">{print_settings.header_left_content}</span>
                            )}
                            {print_settings?.header_left_type === 'image' && print_settings?.header_left_content && (
                                <img src={`/storage/${print_settings.header_left_content}`} alt="left logo" className="h-32 w-auto object-contain print-logo-sharp" />
                            )}
                        </div>
                    </div>

                    <div className="w-full">
                        <table className="master-print-table" style={{ fontSize: '14px' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '40px' }}>م</th>
                                    <th>الاسم</th>
                                    <th>الدرجة</th>
                                    <th style={{ width: '100px' }}>رقم الشرطة</th>
                                    <th>الجهة</th>
                                    <th style={{ width: '100px' }}>تاريخ التعيين</th>
                                    <th style={{ width: '130px' }}>المدة الفعلية</th>
                                    <th style={{ width: '130px' }}>المدة حتى ٣٠-٦</th>
                                    {lastThreeYears.map(year => (
                                        <th key={year} style={{ width: '60px' }}>تقييم {toArabicNumerals(year)}</th>
                                    ))}
                                    <th>القرار</th>
                                    <th>ملاحظات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {personnel.map((person, index) => (
                                    <tr key={person.id}>
                                        <td>{toArabicNumerals(index + 1)}</td>
                                        <td className="text-right font-black" style={{ textAlign: 'right', paddingRight: '8px', whiteSpace: 'nowrap' }}>{person.name}</td>
                                        <td>{person.rank || '-'}</td>
                                        <td className="font-bold">{toArabicNumerals(person.police_number)}</td>
                                        <td>{person.sub_department || '-'}</td>
                                        <td>{formatDateArabic(person.hire_date)}</td>
                                        <td>{toArabicNumerals(person.actual_years_of_service || '-')}</td>
                                        <td>{toArabicNumerals(person.years_of_service_30_6 || '-')}</td>
                                        {lastThreeYears.map(year => {
                                            const val = person['eval_' + year] || '';
                                            if (!val || val === '-') {
                                                return <td key={year}>-</td>;
                                            }
                                            const parts = val.split('|');
                                            let score = '-';
                                            if (parts[0]) {
                                                const num = parseFloat(parts[0]);
                                                const formatted = isNaN(num) ? parts[0] : Math.round(num).toString();
                                                score = toArabicNumerals(formatted);
                                            }
                                            const evaluation = parts[1] || '';
                                            return (
                                                <td key={year} style={{ textAlign: 'center' }}>
                                                    <div className="flex flex-col items-center justify-center gap-0.5">
                                                        <span className="font-black text-sm">{score}</span>
                                                        {evaluation && <span className="text-[10px] text-gray-600 font-bold block">{evaluation}</span>}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                        <td className="font-bold">{person.decision || '-'}</td>
                                        <td className="text-xs">{person.notes || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer Section */}
                    <div className="report-footer mt-12 pt-8 border-t-2 border-black text-black break-inside-avoid">
                    {/* Footer Section */}
                    <div className="report-footer mt-12 pt-8 border-t-2 border-black text-black break-inside-avoid">
                        {print_settings?.footer_text && (
                            <p className="text-center text-sm text-gray-500 mb-4 font-bold">{print_settings.footer_text}</p>
                        )}
                    </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { size: A4 landscape; margin: 0 !important; }
                    .printable-wrapper { box-shadow: none !important; margin: 0 !important; width: 100% !important; }
                    .report-content { padding: 15mm 20mm !important; }
                    .no-print { display: none !important; }
                }
            ` }} />
        </div>
    );
}
