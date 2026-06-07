import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import React, { useMemo } from 'react';
import { Head } from '@inertiajs/react';

interface Person {
    id: number;
    name: string;
    rank?: string;
    excel_m?: string;
    police_number: string;
    birth_date?: string;
    hire_date?: string;
    last_promotion_date?: string;
    age_text?: string;
    service_text?: string;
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
    gender?: string;
    religion?: string;
    marital_status?: string;
    children_count?: number;
    phone1?: string;
    phone2?: string;
    blood_type?: string;
    detailed_address?: string;
    image?: string;
    license_image?: string;
    license_expiry_date?: string;
    is_weapons_banned?: boolean;
    last_decision_number?: string;
}

interface Department {
    id?: number;
    name?: string;
    footer_text?: string;
    signatures?: {
        right: { name: string; label: string };
        left: { name: string; label: string };
    };
}

interface PageProps {
    person: Person;
    print_settings?: Department;
}

function calcAge(birthDate?: string): string {
    if (!birthDate) return '-';
    const birth = new Date(birthDate);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    if (days < 0) { months--; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    return `${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم`;
}

function calcService(hireDate?: string): string {
    if (!hireDate) return '-';
    const hire = new Date(hireDate);
    const today = new Date();
    let years = today.getFullYear() - hire.getFullYear();
    let months = today.getMonth() - hire.getMonth();
    let days = today.getDate() - hire.getDate();
    if (days < 0) { months--; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    return `${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم`;
}

const genderLabel: Record<string, string> = { male: 'ذكر', female: 'أنثى' };
const religionLabel: Record<string, string> = { muslim: 'مسلم', christian: 'مسيحي' };
const maritalLabel: Record<string, string> = { single: 'أعزب', married: 'متزوج', married_with_dependents: 'متزوج ويعول' };

export default function ProfileReport({ person, print_settings }: PageProps) {
    const todayDate = useMemo(() => formatDateArabic(new Date().toISOString().slice(0, 10)), []);

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Backspace') {
                const activeElement = document.activeElement;
                const isInput = activeElement instanceof HTMLInputElement || 
                               activeElement instanceof HTMLTextAreaElement ||
                               (activeElement as HTMLElement)?.isContentEditable;

                if (!isInput) {
                    e.preventDefault();
                    window.history.back();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const printOptions = useMemo(() => {
        if (typeof window === 'undefined') {
            return { excludeFields: new Set<string>(), image: true, weapons_ban: true };
        }
        const params = new URLSearchParams(window.location.search);
        const excludeFields = new Set<string>(params.get('exclude_fields')?.split(',') || []);
        const image = params.get('exclude_image') !== '1';
        const weapons_ban = params.get('exclude_weapons_ban') !== '1';
        return { excludeFields, image, weapons_ban };
    }, []);

    const sections = useMemo(() => {
        const allSections = [
            {
                id: 'basic',
                title: 'المعلومات الأساسية',
                fields: [
                    { id: 'name', label: 'الاسم الرباعي', value: person.name, fullWidth: true },
                    { id: 'rank', label: 'الدرجة الحالية', value: person.rank || '-' },
                    { id: 'police_number', label: 'رقم الشرطة', value: toArabicNumerals(person.police_number) || '-' },
                    { id: 'excel_m', label: 'مسلسل الإدارة (م)', value: toArabicNumerals(person.excel_m) || '-' },
                    { id: 'birth_date', label: 'تاريخ الميلاد', value: formatDateArabic(person.birth_date) || '-' },
                    { id: 'age', label: 'السن الحالي', value: person.age_text || calcAge(person.birth_date) },
                ]
            },
            {
                id: 'job',
                title: 'البيانات الوظيفية',
                fields: [
                    { id: 'department', label: 'الجهة الأساسية', value: person.department || '-' },
                    { id: 'sub_department', label: 'الجهة الفرعية', value: person.sub_department || '-' },
                    { id: 'assigned_work', label: 'العمل المكلف به', value: person.assigned_work || '-' },
                    { id: 'hire_date', label: 'تاريخ التعيين', value: formatDateArabic(person.hire_date) || '-' },
                    { id: 'service', label: 'مدة الخدمة', value: person.service_text || calcService(person.hire_date) },
                    { id: 'last_promotion_date', label: 'تاريخ آخر ترقية', value: formatDateArabic(person.last_promotion_date) || '-' },
                    { id: 'last_decision_number', label: 'رقم آخر قرار', value: person.last_decision_number || '-' },
                    { id: 'batch_number', label: 'رقم الدفعة', value: toArabicNumerals(person.batch_number) || '-' },
                    { id: 'insurance_number', label: 'الرقم التأميني', value: toArabicNumerals(person.insurance_number) || '-' },
                    { id: 'seniority_graduation_year', label: 'سنة التخرج', value: toArabicNumerals(person.seniority_graduation_year) || '-' },
                    { id: 'seniority_order', label: 'ترتيب الأقدمية', value: toArabicNumerals(person.seniority_order) || '-' },
                    { id: 'job_notes', label: 'ملاحظات وظيفية', value: person.job_notes || '-', fullWidth: true },
                ]
            },
            {
                id: 'personal',
                title: 'البيانات الشخصية والاجتماعية',
                fields: [
                    { id: 'national_id', label: 'الرقم القومي', value: toArabicNumerals(person.national_id) || '-' },
                    { id: 'mother_name', label: 'اسم الأم', value: person.mother_name || '-' },
                    { id: 'birth_place', label: 'محل الميلاد', value: person.birth_place || '-' },
                    { id: 'governorate', label: 'المحافظة', value: person.governorate || '-' },
                    { id: 'gender', label: 'النوع', value: (person.gender as string) || '-' },
                    { id: 'religion', label: 'الديانة', value: (person.religion as string) || '-' },
                    { id: 'marital_status', label: 'الحالة الاجتماعية', value: (person.marital_status as string) || '-' },
                    { id: 'children_count', label: 'عدد الأبناء', value: toArabicNumerals(person.children_count) || '٠' },
                    { id: 'blood_type', label: 'فصيلة الدم', value: person.blood_type || '-' },
                    { id: 'license_expiry_date', label: 'انتهاء الرخصة', value: formatDateArabic(person.license_expiry_date) || '-' },
                ]
            },
            {
                id: 'contact',
                title: 'بيانات الاتصال والعنوان',
                fields: [
                    { id: 'phone1', label: 'رقم الهاتف (١)', value: toArabicNumerals(person.phone1) || '-' },
                    { id: 'phone2', label: 'رقم الهاتف (٢)', value: toArabicNumerals(person.phone2) || '-' },
                    { id: 'detailed_address', label: 'العنوان التفصيلي', value: person.detailed_address || '-', fullWidth: true },
                ]
            }
        ];

        return allSections.map(section => ({
            ...section,
            fields: section.fields.filter(field => !printOptions.excludeFields.has(field.id))
        })).filter(section => section.fields.length > 0);
    }, [printOptions, person]);

    return (
        <div className="profile-report-page" dir="rtl">
            <Head title={`استمارة بيانات - ${person.name}`} />

            {/* Print / Close Buttons */}
            <div className="no-print action-bar">
                <button onClick={() => window.print()} className="print-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256">
                        <path d="M240,72H216V40a16,16,0,0,0-16-16H56A16,16,0,0,0,40,40V72H16a16,16,0,0,0-16,16v88a16,16,0,0,0,16,16H40v40a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V192h24a16,16,0,0,0,16-16V88A16,16,0,0,0,240,72ZM56,40H200V72H56ZM200,232H56V176H200v56Zm40-56H216V168a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8v8H16V88H240v88Z" />
                    </svg>
                    طباعة الاستمارة
                </button>
                <button onClick={() => window.close()} className="close-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    إغلاق النافذة
                </button>
            </div>

            {/* A4 Paper */}
            <div className="a4-paper">

                {/* Decorative double border */}
                <div className="paper-border" />

                <div className="paper-content">

                    {/* Header */}
                    <div className="report-header">
                        <h2 className="report-title ">بيان حالة فرد / {person.name}</h2>
                        {person.is_weapons_banned && printOptions.weapons_ban && (
                            <div className="weapons-ban-badge">ممنوع من حمل السلاح</div>
                        )}
                    </div>

                    {/* Sections */}
                    <div className="sections-container">
                        {sections.map((section, idx) => {
                            const showImageOnThisSection = idx === 0 && printOptions.image && person.image;
                            return (
                                <div key={idx} className="section-block" style={showImageOnThisSection ? { position: 'relative', minHeight: '140px' } : {}}>
                                    <div className="section-title-row">
                                        <h3 className="section-title">{section.title}</h3>
                                        <div className="section-line" />
                                    </div>
                                    <div className="fields-grid" style={showImageOnThisSection ? { width: 'calc(100% - 110px)' } : {}}>
                                        {section.fields.map((field, fIdx) => (
                                            <div key={fIdx} className={`field-row${field.fullWidth ? ' full-width' : ''}`}>
                                                <span className="field-label">{field.label}:</span>
                                                <span className="field-value">{field.value || '-'}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {showImageOnThisSection && (
                                        <div style={{ position: 'absolute', left: '0', top: '40px' }}>
                                            <img 
                                                src={`/storage/${person.image}`} 
                                                alt={person.name} 
                                                style={{ width: '90px', height: '115px', objectFit: 'cover', border: '2px solid #94a3b8', borderRadius: '8px', padding: '2px', background: '#fff' }}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="report-footer">
                        <div className="footer-date">
                            تحريراً في : <span className="footer-date-value">{toArabicNumerals(todayDate)}</span>
                        </div>

                        {print_settings?.footer_text && (
                            <p className="footer-text">{print_settings.footer_text}</p>
                        )}

                        
                    </div>

                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

                *, *::before, *::after { box-sizing: border-box; }

                body {
                    font-family: 'Cairo', sans-serif;
                    background: #f1f5f9;
                    margin: 0;
                    padding: 0;
                    direction: rtl;
                }

                .profile-report-page {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 2rem;
                    padding: 2rem;
                    background: #f1f5f9;
                    font-family: 'Cairo', sans-serif;
                }

                /* ── Action Bar ── */
                .action-bar {
                    display: flex;
                    gap: 1rem;
                }
                .print-btn, .close-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 2rem;
                    border: none;
                    border-radius: 0.5rem;
                    font-family: 'Cairo', sans-serif;
                    font-size: 1rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .print-btn { background: #2563eb; color: #fff; }
                .print-btn:hover { background: #1d4ed8; }
                .close-btn { background: #dc2626; color: #fff; }
                .close-btn:hover { background: #b91c1c; }

                /* ── A4 Paper ── */
                .a4-paper {
                    width: 210mm;
                    min-height: 297mm;
                    background: white;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
                    position: relative;
                    overflow: hidden;
                }

                .paper-border {
                    position: absolute;
                    inset: 6px;
                    border: 8px double #cbd5e1;
                    pointer-events: none;
                    z-index: 0;
                }

                .paper-content {
                    position: relative;
                    z-index: 1;
                    padding: 10mm 12mm;
                }

                /* ── Header ── */
                .report-header {
                    text-align: center;
                    border-bottom: 2px solid #111;
                    padding-bottom: 6px;
                    margin-bottom: 10px;
                }
                .report-title {
                    font-size: 20px;
                    font-weight: 900;
                    color: #111;
                    margin: 0 0 4px 0;
                    display: inline-block;
                    border-bottom: 2px solid #111;
                    padding: 0 16px 2px;
                }
                .weapons-ban-badge {
                    display: inline-block;
                    margin-top: 6px;
                    background: #fee2e2;
                    border: 2px solid #dc2626;
                    color: #991b1b;
                    font-weight: 900;
                    font-size: 12px;
                    padding: 2px 16px;
                    border-radius: 999px;
                }

                /* ── Sections ── */
                .sections-container {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-top: 2rem;
                }
                .section-block {
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
                .section-title-row {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 15px;
                    margin-top: 1rem;
                }
                .section-title {
                    font-size: 18px;
                    font-weight: 900;
                    color: #111;
                    white-space: nowrap;
                    margin: 0;
                    border-right: 4px solid #111;
                    padding-right: 6px;
                    background: white;
                    position: relative;
                    z-index: 1;
                }
                .section-line {
                    flex: 1;
                    height: 1px;
                    background: #94a3b8;
                }

                /* ── Fields Grid ── */
                .fields-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 8px 16px;
                    padding: 0 4px;
                }
                .field-row {
                    display: flex;
                    align-items: baseline;
                    gap: 4px;
                    border-bottom: 1px solid #f1f5f9;
                    padding: 2px 0;
                }
                .field-row.full-width {
                    grid-column: 1 / -1;
                }
                .field-label {
                    font-size: 14px;
                    font-weight: 700;
                    color: #64748b;
                    white-space: nowrap;
                    flex-shrink: 0;
                }
                .field-value {
                    font-size: 14px;
                    font-weight: 700;
                    color: #111;
                }

                /* ── Footer ── */
                .report-footer {
                    margin-top: 16px;
                    padding-top: 10px;
                    border-top: 2px solid #e2e8f0;
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
                .footer-date {
                    font-size: 14px;
                    font-weight: 700;
                    color: #64748b;
                    text-align: right;
                    margin-bottom: 10px;
                }
                .footer-date-value {
                    color: #111;
                    padding: 0 8px;
                }
                .footer-text {
                    font-size: 14px;
                    text-align: center;
                    color: #64748b;
                    font-weight: 700;
                    margin-bottom: 12px;
                }
                .signatures-row {
                    display: flex;
                    justify-content: space-between;
                    flex-direction: row-reverse;
                    padding: 0 24px;
                }
                .signature-block {
                    text-align: center;
                    min-width: 140px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4px;
                }
                .sig-name {
                    font-size: 13px;
                    font-weight: 900;
                    color: #111;
                    font-style: italic;
                }
                .sig-label {
                    font-size: 12px;
                    font-weight: 700;
                    color: #334155;
                }
                .sig-line {
                    width: 160px;
                    height: 1px;
                    background: #cbd5e1;
                    margin-top: 4px;
                }

                /* ── Print ── */
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 10mm;
                    }

                    *, *::before, *::after {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Hide everything first */
                    body * {
                        visibility: hidden !important;
                    }

                    /* Show only the paper content */
                    .a4-paper, .a4-paper * {
                        visibility: visible !important;
                    }

                    /* Position the paper at top-left */
                    .a4-paper {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                        min-height: 0 !important;
                        overflow: visible !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    .paper-border {
                        display: none !important;
                    }

                    .paper-content {
                        position: static !important;
                    }
                }
            `}} />
        </div>
    );
}
