import { toArabicNumerals } from '@/lib/utils';
import React, { useMemo, useRef } from 'react';
import { Head } from '@inertiajs/react';
import './PrintStyles.css';
import logoP from '../../../assets/logoP.png';
import Picture2 from '../../../assets/Picture2.jpg';

interface Person {
    id: number;
    name: string;
    rank?: string;
    excel_m?: string;
    police_number: string;
    birth_date?: string;
    hire_date?: string;
    age_text: string;
    service_text: string;
    assigned_work?: string;
    department?: string;
    sub_department?: string;
    batch_number?: string;
    seniority_order?: string;
    seniority_graduation_year?: number;
    insurance_number?: string;
    job_notes?: string;
    national_id?: string;
    mother_name?: string;
    birth_place?: string;
    governorate?: string;
    gender: string;
    religion: string;
    marital_status: string;
    children_count?: number;
    phone1?: string;
    phone2?: string;
    blood_type?: string;
    detailed_address?: string;
    image?: string;
    license_image?: string;
    license_expiry_date?: string;
    is_weapons_banned?: boolean;
}

interface PageProps {
    person: Person;
}

export default function ProfileReport({ person }: PageProps) {
    const todayDate = useMemo(
        () => new Date().toLocaleDateString('ar-EG-u-nu-arab', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }),
        [],
    );

    const infoRows = [
        {
            title: 'المعلومات الأساسية',
            fields: [
                { label: 'الاسم الرباعي', value: person.name, fullWidth: true },
                { label: 'الدرجة الحالية', value: person.rank || '-' },
                { label: 'مسلسل كشف الإدارة (م)', value: toArabicNumerals(person.excel_m) || '-' },
                { label: 'رقم الشرطة', value: toArabicNumerals(person.police_number) },
                { label: 'تاريخ الميلاد', value: toArabicNumerals(person.birth_date) || '-' },
                { label: 'السن الحالي', value: person.age_text },
            ]
        },
        {
            title: 'البيانات الوظيفية',
            fields: [
                { label: 'الجهة الأساسية', value: person.department || '-' },
                { label: 'الجهة الفرعية', value: person.sub_department || '-' },
                { label: 'العمل المكلف به', value: person.assigned_work || '-' },
                { label: 'تاريخ التعيين', value: toArabicNumerals(person.hire_date) || '-' },
                { label: 'مدة الخدمة', value: person.service_text },
                { label: 'رقم الدفعة', value: toArabicNumerals(person.batch_number) || '-' },
                { label: 'الرقم التأميني', value: toArabicNumerals(person.insurance_number) || '-' },
                { label: 'سنة التخرج', value: toArabicNumerals(person.seniority_graduation_year) || '-' },
                { label: 'ترتيب الأقدمية', value: toArabicNumerals(person.seniority_order) || '-' },
                { label: 'ملاحظات وظيفية', value: person.job_notes || '-', fullWidth: true },
            ]
        },
        {
            title: 'البيانات الشخصية والاجتماعية',
            fields: [
                { label: 'الرقم القومي', value: toArabicNumerals(person.national_id) || '-' },
                { label: 'اسم الأم', value: person.mother_name || '-' },
                { label: 'محل الميلاد', value: person.birth_place || '-' },
                { label: 'المحافظة', value: person.governorate || '-' },
                { label: 'النوع', value: person.gender },
                { label: 'الديانة', value: person.religion },
                { label: 'الحالة الاجتماعية', value: person.marital_status },
                { label: 'عدد الأبناء', value: toArabicNumerals(person.children_count) || '٠' },
                { label: 'فصيلة الدم', value: person.blood_type || '-' },
                { label: 'انتهاء الرخصة', value: toArabicNumerals(person.license_expiry_date) || '-' },
            ]
        },
        {
            title: 'بيانات الاتصال والعنوان',
            fields: [
                { label: 'رقم الهاتف (١)', value: toArabicNumerals(person.phone1) || '-' },
                { label: 'رقم الهاتف (٢)', value: toArabicNumerals(person.phone2) || '-' },
                { label: 'العنوان التفصيلي', value: person.detailed_address || '-', fullWidth: true },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title={`استمارة بيانات - ${person.name}`} />

            {/* Print Button */}
            {/* Print Button & Close Button */}
            <div className="no-print flex justify-center gap-4 mb-10">
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256"><path d="M240,72H216V40a16,16,0,0,0-16-16H56A16,16,0,0,0,40,40V72H16a16,16,0,0,0-16,16v88a16,16,0,0,0,16,16H40v40a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V192h24a16,16,0,0,0,16-16V88A16,16,0,0,0,240,72ZM56,40H200V72H56ZM200,232H56V176H200v56Zm40-56H216V168a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8v8H16V88H240v88Z"></path></svg>
                    <span>طباعة الاستمارة</span>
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

            {/* Report Paper */}
            <div className="printable-wrapper mx-auto shadow-2xl bg-white"
                style={{ width: '210mm', minHeight: '297mm', position: 'relative', overflow: 'hidden' }}>

                {/* Decorative Frame */}
                <div className="absolute inset-0 border-[10px] border-double border-slate-200 pointer-events-none print:border-slate-300"></div>

                {/* Watermark removed */}

                <div className="report-content" style={{ padding: '10mm 12mm', position: 'relative', zIndex: 1 }}>
                    {/* Header: Matched with LedgersReport */}
                    <div className="report-header flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                        <div className="text-right w-1/4">
                            <img src={Picture2} alt="right logo" className="h-28 w-auto object-contain print-logo-sharp" />
                        </div>
                        <div className="text-center flex-1">
                            {/* Empty Center like LedgersReport */}
                        </div>
                        <div className="text-left w-1/4 flex justify-end">
                            <img src={logoP} alt="left logo" className="h-28 w-28 object-contain print-logo-sharp" />
                        </div>
                    </div>

                    {/* Section Title under Header */}
                    <div className="flex flex-col items-center mb-10">
                        <div className="border-b-4 border-black pb-2 mb-2 px-10">
                            <h1 className="text-4xl font-black tracking-widest text-slate-900">استمارة بيانات فرد</h1>
                        </div>
                        {person.is_weapons_banned && (
                            <div className="mt-2 bg-red-100 border-2 border-red-600 px-6 py-1 rounded-full">
                                <span className="text-red-700 font-black text-xl">ممنوع من حمل السلاح</span>
                            </div>
                        )}
                    </div>

                    {/* Personal Segment & Photo Box */}

                    {/* Detailed Data Sections: More structured Grid */}
                    <div className="space-y-8">
                        {infoRows.map((section, idx) => (
                            <div key={idx} className="relative group">
                                {/* Section Header */}
                                <div className="flex items-center gap-4 mb-4">
                                    <h3 className="text-xl font-black text-slate-900 whitespace-nowrap bg-white pl-4 relative z-10 border-r-4 border-black pr-2">
                                        {section.title}
                                    </h3>
                                    <div className="flex-1 h-px bg-slate-300"></div>
                                </div>

                                {/* Section Content - Special layout for first section with photo */}
                                {idx === 0 ? (
                                    <div className="flex gap-8 items-start">
                                        {/* Data Fields */}
                                        <div className="flex-1 grid grid-cols-2 gap-x-12 gap-y-5 px-4">
                                            {section.fields.map((field, fIdx) => (
                                                <div key={fIdx} className={`flex items-baseline justify-start gap-2 border-b border-slate-100 pb-2 ${field.fullWidth ? 'col-span-2' : ''}`}>
                                                    <span className="text-slate-600 font-bold text-sm whitespace-nowrap">{field.label}:</span>
                                                    <span className="font-bold text-slate-950 text-base">
                                                        {field.value || '-'}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Photo on the right */}
                                        <div className="flex flex-col gap-4 shrink-0">
                                            {/* Profile Photo */}
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="relative border-2 border-slate-900 p-1 bg-white shadow-xl" style={{ width: '130px', height: '160px' }}>
                                                    {person.image ? (
                                                        <img src={`/storage/${person.image}`} alt={person.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400 text-xs italic text-center px-2">
                                                            يتم لصق الصورة الشخصية هنا
                                                        </div>
                                                    )}
                                                    {/* Decorative photo corner markers */}
                                                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-slate-400"></div>
                                                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-slate-400"></div>
                                                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-slate-400"></div>
                                                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-slate-400"></div>
                                                </div>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">الصورة الشخصية</span>
                                            </div>

                                            {/* License Photo (If exists) */}
                                            {person.license_image && (
                                                <div className="flex flex-col items-center gap-2">
                                                    <div className="relative border-2 border-slate-700 p-1 bg-white shadow-lg" style={{ width: '130px', height: '90px' }}>
                                                        <img src={`/storage/${person.license_image}`} alt="License" className="w-full h-full object-cover" />
                                                        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-slate-300"></div>
                                                        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-slate-300"></div>
                                                        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-slate-300"></div>
                                                        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-slate-300"></div>
                                                    </div>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">صورة الرخصة</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-x-12 gap-y-5 px-4">
                                        {section.fields.map((field, fIdx) => (
                                            <div key={fIdx} className={`flex items-baseline justify-start gap-2 border-b border-slate-100 pb-2 ${field.fullWidth ? 'col-span-2' : ''}`}>
                                                <span className="text-slate-600 font-bold text-sm whitespace-nowrap">{field.label}:</span>
                                                <span className="font-bold text-slate-950 text-base">
                                                    {field.value || '-'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Footer: More formal authority section */}
                    <div className="report-footer mt-20 pt-8 border-t-2 border-slate-200 text-slate-900 relative">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                        </div>

                        <div className="text-right text-sm font-bold text-slate-500 mb-12">
                            <span>تحريراً في : </span>
                            <span className="text-slate-900 px-4">{toArabicNumerals(todayDate)}</span>
                        </div>

                        <div className="flex justify-between items-start pt-8">
                            <div className="text-center">
                                <span className="text-lg font-black italic text-slate-900 block mb-2">عقيد / أحمد ابراهيم</span>
                                <p className="text-base font-medium text-slate-800">رئيس قسم شئون الأفراد</p>
                                <div className="w-56 h-px bg-slate-300 mt-2 mx-auto"></div>
                            </div>

                            <div className="text-center">
                                <span className="text-lg font-black italic text-slate-900 block mb-2">عميد / محمد ممدوح الكفراوي</span>
                                <p className="text-base font-medium text-slate-800">مدير إدارة الشئون الإدارية</p>
                                <div className="w-56 h-px bg-slate-300 mt-2 mx-auto"></div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');

                .printable-wrapper {
                    font-family: 'Cairo', sans-serif !important;
                }

                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 20mm 15mm;
                    }
                    body {
                        margin: 0;
                        padding: 0;
                        background: white !important;
                    }
                    .no-print-bg {
                        background: white !important;
                        padding: 0 !important;
                    }
                    body * {
                        visibility: hidden !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .printable-wrapper, .printable-wrapper * {
                        visibility: visible !important;
                    }
                    .printable-wrapper {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        width: 210mm !important;
                        min-height: 297mm !important;
                        border: none !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    
                    /* Prevent page breaks inside sections */
                    .relative.group {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Keep section header with content */
                    .report-header {
                        page-break-after: avoid !important;
                        break-after: avoid !important;
                    }
                    
                    /* Keep footer together */
                    .report-footer {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    .bg-slate-50 {
                        background-color: #f8fafc !important;
                    }
                    .bg-slate-100 {
                        background-color: #f1f5f9 !important;
                    }
                    .text-slate-500 {
                        color: #64748b !important;
                    }
                    .text-slate-600 {
                        color: #475569 !important;
                    }
                    .text-slate-900 {
                        color: #0f172a !important;
                    }
                    .text-slate-950 {
                        color: #020617 !important;
                    }
                    .border-slate-100 {
                        border-color: #f1f5f9 !important;
                    }
                    .border-slate-200 {
                        border-color: #e2e8f0 !important;
                    }
                    .border-slate-300 {
                        border-color: #cbd5e1 !important;
                    }
                    .border-slate-700 {
                        border-color: #334155 !important;
                    }
                    .border-slate-900 {
                        border-color: #0f172a !important;
                    }
                }
                `
            }} />
        </div>
    );
}

