import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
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

import { Department } from '@/types';

interface PageProps {
    person: Person;
    print_settings?: Department;
}

export default function ProfileReport({ person, print_settings }: PageProps) {
    const todayDate = useMemo(() => formatDateArabic(new Date()), []);

    const infoRows = [
        {
            title: 'المعلومات الأساسية',
            fields: [
                { label: 'الاسم الرباعي', value: person.name, fullWidth: true },
                { label: 'الدرجة الحالية', value: person.rank || '-' },
                { label: 'رقم الشرطة', value: toArabicNumerals(person.police_number) },
                { label: 'تاريخ الميلاد', value: formatDateArabic(person.birth_date) },
                { label: 'السن الحالي', value: person.age_text },
            ]
        },
        {
            title: 'البيانات الوظيفية',
            fields: [
                { label: 'الجهة الأساسية', value: person.department || '-' },
                { label: 'الجهة الفرعية', value: person.sub_department || '-' },
                { label: 'العمل المكلف به', value: person.assigned_work || '-' },
                { label: 'تاريخ التعيين', value: formatDateArabic(person.hire_date) },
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
                { label: 'انتهاء الرخصة', value: formatDateArabic(person.license_expiry_date) },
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
        <div className="profile-report-page no-print-bg" dir="rtl">
            <Head title={`استمارة بيانات - ${person.name}`} />

            {/* Print Button & Close Button */}
            <div className="no-print">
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

                <div className="report-content" style={{ padding: '6mm 8mm', position: 'relative', zIndex: 1 }}>
                    {/* Header */}
                    <div className="report-header text-center mb-3 border-b-2 border-black pb-2" style={{ textAlign: 'center' }}>
                        <h2 className="font-bold inline-block border-b-2 border-black pb-0.5 px-4" style={{ fontSize: '16px', fontWeight: '800' }}>
                            بيان حالة فرد / {person.name}
                        </h2>
                    </div>
                        {person.is_weapons_banned && (
                            <div className="mt-1 mb-2 bg-red-100 border-2 border-red-600 px-3 py-0.5 rounded-full text-center">
                                <span className="text-red-700 font-black" style={{ fontSize: '12px' }}>ممنوع من حمل السلاح</span>
                            </div>
                        )}

                    {/* Detailed Data Sections */}
                    <div className="space-y-2">
                        {infoRows.map((section, idx) => (
                            <div key={idx} className="relative group">
                                {/* Section Header */}
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-black text-slate-900 whitespace-nowrap bg-white pl-2 relative z-10 border-r-4 border-black pr-2" style={{ fontSize: '12px' }}>
                                        {section.title}
                                    </h3>
                                    <div className="flex-1 h-px bg-slate-400"></div>
                                </div>

                                {/* Section Content */}
                                <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 px-1">
                                    {section.fields.map((field, fIdx) => (
                                        <div key={fIdx} className={`flex items-baseline justify-start gap-1 border-b border-slate-100 pb-0.5 ${field.fullWidth ? 'col-span-2' : ''}`}>
                                            <span className="text-slate-500 font-bold whitespace-nowrap" style={{ fontSize: '10px' }}>{field.label}:</span>
                                            <span className="font-bold text-slate-900" style={{ fontSize: '11px' }}>
                                                {field.value || '-'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer: More formal authority section */}
                    <div className="report-footer mt-4 pt-3 border-t-2 border-slate-200 text-slate-900 relative">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                        </div>

                        <div className="text-right font-bold text-slate-500 mb-3" style={{ fontSize: '11px' }}>
                            <span>تحريراً في : </span>
                            <span className="text-slate-900 px-2">{toArabicNumerals(todayDate)}</span>
                        </div>

                        {print_settings?.footer_text && (
                            <p className="text-center text-sm text-gray-500 mb-4 font-bold">{print_settings.footer_text}</p>
                        )}

                        <div className="flex justify-between items-start pt-2 flex-row-reverse px-6">
                            {print_settings?.signatures ? (
                                <>
                                    {/* Right Signature */}
                                    <div className="text-center min-w-[150px]">
                                        <span className="text-lg font-black italic text-slate-900 block mb-0.5">{print_settings.signatures.right.name}</span>
                                        <p className="text-base font-bold text-slate-800">{print_settings.signatures.right.label}</p>
                                    </div>

                                    {/* Left Signature */}
                                    <div className="text-center min-w-[150px]">
                                        <span className="text-lg font-black italic text-slate-900 block mb-0.5">{print_settings.signatures.left.name}</span>
                                        <p className="text-base font-bold text-slate-800">{print_settings.signatures.left.label}</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="text-center">
                                        <span className="text-lg font-black italic text-slate-900 block mb-1">عقيد / أحمد ابراهيم</span>
                                        <p className="text-base font-bold text-slate-800">رئيس قسم شئون الأفراد</p>
                                        <div className="w-40 h-px bg-slate-300 mt-1 mx-auto"></div>
                                    </div>

                                    <div className="text-center">
                                        <span className="text-lg font-black italic text-slate-900 block mb-1">عميد / محمد ممدوح الكفراوي</span>
                                        <p className="text-base font-bold text-slate-800">مدير إدارة الشئون الإدارية</p>
                                        <div className="w-40 h-px bg-slate-300 mt-1 mx-auto"></div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

                /* Screen styles */
                .profile-report-page {
                    min-height: 100vh;
                    background-color: #f1f5f9;
                    padding: 2rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 2.5rem;
                }

                .profile-report-page .no-print {
                    display: flex;
                    gap: 1rem;
                }

                .printable-wrapper {
                    font-family: 'Cairo', sans-serif !important;
                }

                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 8mm;
                    }

                    *, *::before, *::after {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        background-color: white !important;
                        width: 100% !important;
                        height: auto !important;
                    }

                    .no-print {
                        display: none !important;
                    }

                    .profile-report-page {
                        min-height: 0 !important;
                        height: auto !important;
                        background: white !important;
                        background-color: white !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        display: block !important;
                    }

                    .printable-wrapper {
                        position: static !important;
                        width: 100% !important;
                        min-height: 0 !important;
                        height: auto !important;
                        box-shadow: none !important;
                        border: none !important;
                        background: white !important;
                        background-color: white !important;
                        overflow: visible !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    .relative.group {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }

                    .report-header {
                        page-break-after: avoid !important;
                        break-after: avoid !important;
                    }

                    .report-footer {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                }
                `
            }} />
        </div>
    );
}

