import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Head } from '@inertiajs/react';
import { useMemo } from 'react';
import { Printer, X } from 'lucide-react';
import { Department } from '@/types';
import './persons/PrintStyles.css';

interface PersonnelSummaryRow {
    id: number;
    name: string;
    police_number: string;
    rank?: string;
    department?: string;
    sub_department?: string;
    hire_date?: string | null;
    [key: string]: any;
}

interface PageProps {
    personnel: PersonnelSummaryRow[];
    lastThreeYears: number[];
    print_settings?: Department;
}

export default function EvaluationSummaryReport({ personnel, lastThreeYears, print_settings }: PageProps) {
    const todayDate = useMemo(() => formatDateArabic(new Date()), []);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="no-print-bg min-h-screen bg-white p-4 sm:p-8" dir="rtl">
            <Head title="ملخص التقييمات" />

            <div className="no-print mb-10 flex justify-center gap-4">
                <button
                    onClick={handlePrint}
                    className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-800 px-10 py-4 font-bold text-white shadow-lg transition-all active:scale-95 hover:bg-slate-900"
                >
                    <Printer className="h-5 w-5" />
                    <span>طباعة الكشف</span>
                </button>

                <button
                    onClick={() => window.close()}
                    className="flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-10 py-4 font-bold text-white shadow-lg transition-all active:scale-95 hover:bg-red-700"
                >
                    <X className="h-5 w-5" />
                    <span>إغلاق</span>
                </button>
            </div>

            <div
                className="printable-wrapper active-report mx-auto bg-white"
                style={{ width: '297mm', minHeight: '210mm', position: 'relative' }}
            >
                <div
                    className="report-content"
                    style={{ padding: '10mm', boxSizing: 'border-box', backgroundColor: '#ffffff' }}
                >
                    <div className="report-header mb-12 flex items-center justify-between border-b-2 border-black pb-4">
                        <div className="w-1/4 text-right">
                            {print_settings?.header_right_type === 'text' && (
                                <span className="text-lg font-bold">{print_settings.header_right_content}</span>
                            )}
                            {print_settings?.header_right_type === 'image' && print_settings?.header_right_content && (
                                <img
                                    src={`/storage/${print_settings.header_right_content}`}
                                    alt="right logo"
                                    className="print-logo-sharp h-32 w-auto object-contain"
                                />
                            )}
                        </div>

                        <div className="flex-1 text-center">
                            {print_settings?.header_center_text && (
                                <p className="mb-1 text-base font-bold text-gray-700">{print_settings.header_center_text}</p>
                            )}
                            <h1 className="text-3xl font-black">ملخص التقييمات لآخر ثلاث سنوات</h1>
                            <p className="mt-2 text-sm font-bold text-gray-600">تاريخ الطباعة: {todayDate}</p>
                        </div>

                        <div className="flex w-1/4 justify-end text-left">
                            {print_settings?.header_left_type === 'text' && (
                                <span className="text-lg font-bold">{print_settings.header_left_content}</span>
                            )}
                            {print_settings?.header_left_type === 'image' && print_settings?.header_left_content && (
                                <img
                                    src={`/storage/${print_settings.header_left_content}`}
                                    alt="left logo"
                                    className="print-logo-sharp h-32 w-auto object-contain"
                                />
                            )}
                        </div>
                    </div>

                    <div className="w-full">
                        <table className="master-print-table" style={{ fontSize: '15px' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '4%' }}>م</th>
                                    <th style={{ width: '22%' }}>الاسم</th>
                                    <th style={{ width: '10%' }}>رقم الشرطة</th>
                                    <th style={{ width: '11%' }}>الدرجة</th>
                                    <th style={{ width: '12%' }}>الجهة</th>
                                    <th style={{ width: '11%' }}>تاريخ التعيين</th>
                                    {lastThreeYears.map((year) => (
                                        <th key={year} style={{ width: '10%' }}>
                                            تقييم {toArabicNumerals(year)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {personnel.map((person, index) => (
                                    <tr key={person.id}>
                                        <td>{toArabicNumerals(index + 1)}</td>
                                        <td className="text-center font-black" style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                            {person.name}
                                        </td>
                                        <td className="font-bold">{toArabicNumerals(person.police_number || '-')}</td>
                                        <td>{person.rank || '-'}</td>
                                        <td>{person.sub_department || '-'}</td>
                                        <td>{person.hire_date ? formatDateArabic(person.hire_date) : '-'}</td>
                                        {lastThreeYears.map((year) => (
                                            <td key={year}>{toArabicNumerals(person['eval_' + year] || '-')}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="report-footer mt-12 break-inside-avoid border-t-2 border-black pt-8 text-black">
                        {print_settings?.footer_text && (
                            <p className="mb-4 text-center text-sm font-bold text-gray-500">{print_settings.footer_text}</p>
                        )}
                    </div>
                </div>
            </div>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                        .master-print-table th,
                        .master-print-table td {
                            font-size: 15px !important;
                            padding: 10px 8px !important;
                        }
                        .master-print-table th {
                            background-color: #eeeeee !important;
                            print-color-adjust: exact;
                            -webkit-print-color-adjust: exact;
                        }
                        @media print {
                            @page { size: A4 landscape; margin: 0 !important; }
                            .printable-wrapper { box-shadow: none !important; margin: 0 !important; width: 100% !important; }
                            .report-content { padding: 15mm 20mm !important; }
                            .no-print { display: none !important; }
                        }
                    `,
                }}
            />
        </div>
    );
}
