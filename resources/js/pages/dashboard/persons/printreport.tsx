import { DashboardLayout } from '@/layouts/dashboard-layout';
import { toArabicNumerals } from '@/lib/utils';

import React, { useMemo, useRef } from 'react';
import './PrintStyles.css';
import logoP from '../../../assets/logoP.png';

type PdfOptions = {
    margin?: number | [number, number] | [number, number, number, number];
    filename?: string;
    image?: {
        type?: 'jpeg' | 'png' | 'webp';
        quality?: number;
    };
    html2canvas?: {
        scale?: number;
        useCORS?: boolean;
    };
    jsPDF?: {
        unit?: string;
        format?: string | [number, number];
        orientation?: 'portrait' | 'landscape';
    };
};


export default function PrintReport() {

    const contentRef = useRef<HTMLDivElement>(null);
    const todayDate = useMemo(
        () => new Date().toLocaleDateString('ar-EG-u-nu-arab', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }),
        [],
    );

    const handleExportPdf = async () => {
        if (!contentRef.current) {
            return;
        }

        const html2pdfModule = await import('html2pdf.js');
        const html2pdf = html2pdfModule.default;

        const fileName = `employee-report-${todayDate.replace(/\//g, '-')}.pdf`;
        const options: PdfOptions = {
            margin: 0.25,
            filename: fileName,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
        };

        html2pdf().set(options).from(contentRef.current).save();
    };


    return (
        <DashboardLayout>
            <div className="p-5 bg-gray-100 min-h-screen">

                <div className="no-print flex justify-center gap-6 mb-10">
                    <button
                        onClick={handleExportPdf}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V40a8,8,0,0,0-16,0v84.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"></path></svg>
                        <span>تصدير PDF</span>
                    </button>

                    <button
                        onClick={() => window.close()}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <span>إغلاق النافذة</span>
                    </button>
                </div>

                <div className="print-container-wrapper">
                    <div ref={contentRef} className="a4-page-container">

                        <div className="flex flex-row items-center justify-between header-container">
                            <h1 className="text-xl text-center w-40 leading-relaxed">الإدارة العامة لتدريب قوات الأمن</h1>
                            <div className="flex flex-col items-center justify-center">
                                <h1 className="text-2xl font-bold text-center mb-2">مذكرة معلومات الموظفين</h1>
                                <h2 className="text-xl text-center">تاريخ المذكرة : {todayDate}</h2>
                            </div>
                            <img src={logoP} alt="logo" className="h-28 w-28 object-contain print-logo-sharp" />
                        </div>


                        <h1 className="text-2xl font-bold text-center mt-8">البيانات الأساسية</h1>
                        <div className="w-full border border-gray-300 mt-4 rounded-md grid grid-cols-3 gap-4 data-container">
                            <div className="p-4 flex flex-col gap-4 ">
                                <div className="flex flex-col items-start justify-center">
                                    <h1 className="text-lg font-bold text-right">الاسم الكامل</h1>
                                    <h1 className="text-lg text-right">أحمد محمد حسن</h1>
                                </div>


                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-[15px] font-bold">رقم الشرطة</h2>
                                    <h2 className="text-[15px] ">PS-001234</h2>
                                </div>

                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-[15px] font-bold">العمر</h2>
                                    <h2 className="text-[15px] "> 35 سنة و 10 شهور و 23 أيام</h2>
                                </div>
                            </div>
                            <div className="p-4 flex flex-col gap-4 ">
                                <div className="flex flex-col items-start justify-center">
                                    <h1 className="text-[15px] font-bold text-right">الدرجة</h1>
                                    <h1 className="text-[15px] text-right">امين شرطه ممتاز أول</h1>
                                </div>


                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-[15px] font-bold">تاريخ الميلاد</h2>
                                    <h2 className="text-[15px] ">1990-01-01</h2>
                                </div>

                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-[15px] font-bold">مرشح كادر ضباط</h2>
                                    <h2 className="text-[15px] ">لا</h2>
                                </div>
                            </div>
                            <div className="bg-gray-200  p-4 rounded-md flex items-center justify-center">صوره</div>
                        </div>

                        <h1 className="text-2xl font-bold text-center mt-4">البيانات الوظيفية</h1>
                        <div className="w-full border border-gray-300 mt-4 rounded-md grid grid-cols-3 gap-4">
                            <div className="p-4 flex flex-col gap-4 ">
                                <div className="flex flex-col items-start justify-center">
                                    <h1 className="text-[15px] font-bold text-right">الجهة</h1>
                                    <h1 className="text-[15px] text-right">الإدارة العامة لتدريب قوات الأمن</h1>
                                </div>


                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-[15px] font-bold">تاريخ التعيين</h2>
                                    <h2 className="text-[15px] ">2010-05-15</h2>
                                    <p className="text-[15px]">سنة الخدمة: 15 سنة و 6 شهور و 9 أيام</p>
                                </div>


                            </div>
                            <div className="p-4 flex flex-col gap-4 ">
                                <div className="flex flex-col items-start justify-center">
                                    <h1 className="text-lg font-bold text-right">الجهة الفرعية</h1>
                                    <h1 className="text-[15px] text-right">المركز الأول</h1>
                                </div>


                                <div className="flex flex-col items-start justify-center">
                                    <h2 className="text-lg font-bold">رقم الدفعة</h2>
                                    <h2 className="text-md ">-</h2>
                                </div>

                            </div>
                            <div className="mt-4">
                                <h2 className="text-lg font-bold">العمل المسند</h2>
                                <h2 className="text-md ">-</h2>
                            </div>
                        </div>







                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4">
                            <h1 className="text-2xl font-bold text-center mb-4">التدرج الوظيفي</h1>
                            <table className="w-full border-collapse rounded-md overflow-hidden text-center">
                                <thead className="bg-gray-200">
                                    <tr className="text-[12px]">
                                        <th className="border text-center">م</th>
                                        <th className="border text-center">التدرج الوظيفي</th>
                                        <th className="border text-center">فترة الخدمة من</th>
                                        <th className="border text-center">فترة الخدمة الي</th>
                                        <th className="border text-center">سنة</th>
                                        <th className="border text-center">شهر</th>
                                        <th className="border text-center">يوم</th>
                                        <th className="border text-center">ملاحظات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-[11px]">
                                        <td className="border text-center">1</td>
                                        <td className="border text-center">امين شرطه ممتاز أول</td>
                                        <td className="border text-center">2020-01-01</td>
                                        <td className="border text-center">2025-01-01</td>
                                        <td className="border text-center">5</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">0</td>
                                        <td className="border text-center">ملاحظات</td>

                                    </tr>
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>

            </div>
        </DashboardLayout>
    )
}