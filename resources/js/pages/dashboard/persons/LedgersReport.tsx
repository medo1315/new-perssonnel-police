import { toArabicNumerals, normalizeArabic, formatDateArabic } from '@/lib/utils';
import React, { useMemo, useRef, useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import './PrintStyles.css';
import logoP from '../../../assets/logoP.png';
import Picture2 from '../../../assets/Picture2.jpg';
import { Plus, Printer, Trash2, Upload, ArrowRight, Loader2, X, Calendar, CalendarRange, ListFilter } from 'lucide-react';
import CreatableSelect from 'react-select/creatable';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

interface Field {
    key: string;
    label: string;
    type: string;
}

interface Entry {
    id: number;
    serial_number: string;
    values: Record<string, any>;
}

interface Ledger {
    id: number | string;
    name: string;
    category: string;
    description?: string;
    fields: Field[];
    entries: Entry[];
}

import { Department } from '@/types';

interface Filters {
    mode: 'year' | 'range' | 'all' | 'year_range';
    year?: number;
    from?: string;
    to?: string;
    from_year?: number;
    to_year?: number;
}

interface PageProps {
    person: {
        id: number;
        name: string;
        police_number: string;
        rank?: string;
        department?: string;
        sub_department?: string;
        governorate?: string;
        birth_date?: string;
        hire_date?: string;
        age_text: string;
        service_text: string;
        image?: string;
    };
    ledgers: Ledger[];
    print_settings?: Department;
    filters: Filters;
    available_years: number[];
}

const getSortedEntries = (ledger: Ledger) => {
    return [...ledger.entries].sort((a, b) => {
        // 1. Try sorting by 'year' field descending
        const yearA = parseInt(String(a.values['year'] || ''));
        const yearB = parseInt(String(b.values['year'] || ''));
        if (!isNaN(yearA) && !isNaN(yearB) && yearA !== yearB) {
            return yearB - yearA;
        }

        // 2. Try sorting by any date field descending
        const dateFields = ledger.fields.filter((f) => f.type === 'date' || f.key.toLowerCase().includes('date'));
        for (const field of dateFields) {
            const valA = a.values[field.key];
            const valB = b.values[field.key];
            if (valA && valB && valA !== '-' && valB !== '-') {
                const timeA = new Date(valA).getTime();
                const timeB = new Date(valB).getTime();
                if (!isNaN(timeA) && !isNaN(timeB) && timeA !== timeB) {
                    return timeB - timeA;
                }
            }
        }

        // 3. Try sorting by 'score' or numeric fields descending
        const numFields = ledger.fields.filter((f) => f.type === 'number' || f.key === 'score');
        for (const field of numFields) {
            const valA = parseFloat(String(a.values[field.key] || ''));
            const valB = parseFloat(String(b.values[field.key] || ''));
            if (!isNaN(valA) && !isNaN(valB) && valA !== valB) {
                return valB - valA;
            }
        }

        // 4. Fallback to entry ID descending
        return b.id - a.id;
    });
};

export default function LedgersReport({ person, ledgers, print_settings, filters, available_years }: PageProps) {
    const reportTitle = "بيان الحالة الوظيفية";
    const contentRef = useRef<HTMLDivElement>(null);
    const todayDate = useMemo(
        () => formatDateArabic(new Date()),
        [],
    );

    // Filter state
    const [filterMode, setFilterMode] = useState<'year' | 'range' | 'all' | 'year_range'>(filters.mode || 'year');
    const [selectedYear, setSelectedYear] = useState<number>(filters.year || new Date().getFullYear());
    const [fromYear, setFromYear] = useState<number>(filters.from_year || new Date().getFullYear());
    const [toYear, setToYear] = useState<number>(filters.to_year || new Date().getFullYear());
    const [dateFrom, setDateFrom] = useState<string>(filters.from || '');
    const [dateTo, setDateTo] = useState<string>(filters.to || '');
    const [isFiltering, setIsFiltering] = useState(false);

    const applyFilter = useCallback((
        mode: 'year' | 'range' | 'all' | 'year_range',
        year?: number,
        from?: string,
        to?: string,
        fY?: number,
        tY?: number
    ) => {
        setIsFiltering(true);
        const params: Record<string, any> = { mode };
        if (mode === 'year') params.year = year || selectedYear;
        if (mode === 'range') { params.from = from || dateFrom; params.to = to || dateTo; }
        if (mode === 'year_range') { params.from_year = fY || fromYear; params.to_year = tY || toYear; }

        router.get(route('personnel.ledgers-report', person.id), params, {
            preserveScroll: true,
            onFinish: () => setIsFiltering(false),
        });
    }, [person.id, selectedYear, dateFrom, dateTo, fromYear, toYear]);

    const filterLabel = useMemo(() => {
        if (filters.mode === 'all') return 'جميع السنوات';
        if (filters.mode === 'range' && filters.from && filters.to)
            return `من ${formatDateArabic(filters.from)} إلى ${formatDateArabic(filters.to)}`;
        if (filters.mode === 'year_range' && filters.from_year && filters.to_year)
            return `من سنة ${toArabicNumerals(filters.from_year)} إلى سنة ${toArabicNumerals(filters.to_year)}`;
        return `سنة ${toArabicNumerals(filters.year)}`;
    }, [filters]);

    const yearOptions = useMemo(() => {
        return (available_years || []).map(y => ({
            value: y,
            label: toArabicNumerals(y),
        }));
    }, [available_years]);

    const selectedOption = useMemo(() => {
        return yearOptions.find(opt => opt.value === selectedYear) || null;
    }, [yearOptions, selectedYear]);

    const selectStyles = useMemo(() => ({
        control: (base: any) => ({
            ...base,
            borderColor: '#cbd5e1',
            borderRadius: '0.5rem',
            minHeight: '38px',
            boxShadow: 'none',
            '&:hover': {
                borderColor: '#3b82f6',
            }
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isSelected 
                ? '#2563eb' 
                : state.isFocused 
                    ? '#eff6ff' 
                    : 'white',
            color: state.isSelected ? 'white' : '#334155',
            cursor: 'pointer',
            fontWeight: 'bold',
            textAlign: 'right'
        }),
        singleValue: (base: any) => ({
            ...base,
            color: '#334155',
            textAlign: 'right'
        }),
        menu: (base: any) => ({
            ...base,
            zIndex: 9999,
            textAlign: 'right'
        })
    }), []);

    const [isGenerating, setIsGenerating] = React.useState(false);
    const [placedImages, setPlacedImages] = React.useState<any[]>([]);
    const [selectedId, setSelectedId] = React.useState<number | null>(null);
    const dragInfo = useRef<any>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    // Cache for textToImage to avoid repeated canvas operations
    const textImageCache = useRef<Record<string, Uint8Array>>({});

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Backspace') {
                // Don't go back if user is typing in an input or textarea
                const activeElement = document.activeElement;
                const isInput = activeElement instanceof HTMLInputElement ||
                    activeElement instanceof HTMLTextAreaElement ||
                    (activeElement as HTMLElement)?.isContentEditable;

                if (!isInput) {
                    e.preventDefault();
                    handleReturn();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [person.id]); // handleReturn depends on person.id via getReturnUrl

    const getReturnUrl = () => {
        if (!document.referrer) {
            return route('personnel.view', person.id);
        }

        try {
            const referrerUrl = new URL(document.referrer);

            if (referrerUrl.origin !== window.location.origin) {
                return route('personnel.view', person.id);
            }

            return `${referrerUrl.pathname}${referrerUrl.search}${referrerUrl.hash}`;
        } catch {
            return route('personnel.view', person.id);
        }
    };

    const handleReturn = () => {
        if (window.history.length > 1) {
            window.history.back();
            return;
        }

        window.location.href = getReturnUrl();
    };

    const handleClose = () => {
        if (window.opener && !window.opener.closed) {
            window.close();

            window.setTimeout(() => {
                if (!window.closed) {
                    handleReturn();
                }
            }, 150);

            return;
        }

        handleReturn();
    };

    // Helper to render Arabic text to image bytes for PDF embedding
    const textToImage = async (
        text: string,
        fontSize: number = 30,
        fontWeight: string = 'bold',
        color: string = '#000000'
    ): Promise<Uint8Array> => {
        const cacheKey = `${text}-${fontSize}-${fontWeight}-${color}`;
        if (textImageCache.current[cacheKey]) {
            return textImageCache.current[cacheKey];
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');

        ctx.font = `${fontWeight} ${fontSize}px "Cairo", "Almarai", "Arial", sans-serif`;
        const textMetrics = ctx.measureText(text);
        const width = Math.max(textMetrics.width + 40, 10);
        const height = fontSize * 2.0;

        canvas.width = width;
        canvas.height = height;

        ctx.font = `${fontWeight} ${fontSize}px "Cairo", "Almarai", "Arial", sans-serif`;
        ctx.fillStyle = color;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        ctx.fillText(text, width / 2, height / 2);

        const result = await new Promise<Uint8Array>((resolve) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)));
                } else {
                    resolve(new Uint8Array());
                }
            }, 'image/png');
        });

        textImageCache.current[cacheKey] = result;
        return result;
    };

    const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const newImg = {
                id: Date.now(),
                src: ev.target?.result as string,
                x: 10, y: 10, w: 15, h: 10
            };
            setPlacedImages([...placedImages, newImg]);
            setSelectedId(newImg.id);
        };
        reader.readAsDataURL(file);
    };

    const deleteImage = (id: number) => {
        setPlacedImages(placedImages.filter(img => img.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const startDrag = (e: React.MouseEvent, id: number, type: string) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedId(id);
        dragInfo.current = {
            id,
            type,
            startX: e.clientX,
            startY: e.clientY,
            original: { ...placedImages.find(img => img.id === id) }
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!dragInfo.current || !previewRef.current) return;
        const { id, type, startX, startY, original } = dragInfo.current;
        const rect = previewRef.current.getBoundingClientRect();
        const dx = ((e.clientX - startX) / rect.width) * 100;
        const dy = ((e.clientY - startY) / rect.height) * 100;

        setPlacedImages(prev => prev.map(img => {
            if (img.id !== id) return img;
            if (type === 'drag') {
                return { ...img, x: original.x + dx, y: original.y + dy };
            }
            if (type === 'resize-br') {
                return { ...img, w: Math.max(2, original.w + dx), h: Math.max(2, original.h + dy) };
            }
            if (type === 'resize-tr') {
                return { ...img, w: Math.max(2, original.w + dx), h: Math.max(2, original.h - dy), y: original.y + dy };
            }
            if (type === 'resize-bl') {
                return { ...img, w: Math.max(2, original.w - dx), h: Math.max(2, original.h + dy), x: original.x + dx };
            }
            if (type === 'resize-tl') {
                return { ...img, w: Math.max(2, original.w - dx), h: Math.max(2, original.h - dy), x: original.x + dx, y: original.y + dy };
            }
            if (type === 'resize-r') {
                return { ...img, w: Math.max(2, original.w + dx) };
            }
            if (type === 'resize-b') {
                return { ...img, h: Math.max(2, original.h + dy) };
            }
            if (type === 'resize-l') {
                return { ...img, w: Math.max(2, original.w - dx), x: original.x + dx };
            }
            if (type === 'resize-t') {
                return { ...img, h: Math.max(2, original.h - dy), y: original.y + dy };
            }
            return img;
        }));
    };

    const handleMouseUp = () => {
        dragInfo.current = null;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        const doc = printWindow.document;

        const imagesHtml = placedImages.map(img =>
            `<img src="${img.src}" style="position: absolute; left: ${img.x}%; top: ${img.y}%; width: ${img.w}%; height: ${img.h}%; object-fit: fill;">`
        ).join('');

        doc.write(`
            <html dir="rtl">
            <head>
                <title>بيان الحالة الوظيفية - ${person.name}</title>
                <style>
                    @page { 
                        size: A4 landscape; 
                        margin: 10mm; 
                    }
                    @media print {
                      .no-print { display: none !important; }
                    }
                    body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; direction: rtl; }
                    .report-content { position: relative; width: 100%; }
                    h2 { text-align: center; margin-bottom: 15px; font-size: 18px; font-weight: 900; }
                    table { width: 100%; border-collapse: collapse; border: 2px solid #000; font-size: 14px; table-layout: fixed; word-wrap: break-word; }
                    th { border: 1px solid #000; background-color: #eeeeee !important; padding: 10px 4px; font-weight: bold; font-size: 14px; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    td { border: 1px solid #000; padding: 8px 4px; text-align: center; font-weight: bold; font-size: 14px; word-wrap: break-word; }
                    img { max-width: none !important; }
                    .header-box { text-align: center; margin-bottom: 25px; border-bottom: 2px solid #000; padding-bottom: 15px; }
                    .info-box { border: 2px solid #000; padding: 15px; margin-bottom: 25px; background-color: #eeeeee !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
                    .info-item { display: flex; gap: 10px; font-size: 18px; font-weight: bold; }
                    .ledger-section { margin-bottom: 20px; }
                    .ledger-title { background-color: #eeeeee !important; border-bottom: 2px solid #000; padding: 6px; text-align: center; font-size: 18px; font-weight: 900; margin-bottom: 10px; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    .footer-section { margin-top: 40px; padding-top: 20px; border-top: 2.5px solid #000; font-weight: bold; }
                    .no-print-btn {
                      position: fixed;
                      top: 20px;
                      left: 20px;
                      padding: 10px 20px;
                      background: #ef4444;
                      color: white;
                      border: none;
                      border-radius: 8px;
                      cursor: pointer;
                      font-weight: bold;
                      z-index: 9999;
                    }
                </style>
            </head>
            <body>
                <button class="no-print no-print-btn" onclick="window.close()">إغلاق النافذة</button>
                <div class="report-content">
                    <div class="header-box">
                        <h2 style="display: inline-block; border-bottom: 2.5px solid #000; padding: 5px 20px; margin-top: 10px;">بيان الحالة الوظيفية <span style="font-size: 18px; font-weight: 700;">( ${filterLabel} )</span></h2>
                    </div>

                    <div class="info-box">
                        <div class="info-grid">
                            <div class="info-item"><span>الاســــــم:</span> <span>${person.name}</span></div>
                            <div class="info-item"><span>الدرجـــــة:</span> <span>${person.rank || '-'}</span></div>
                            <div class="info-item"><span>رقم الشرطة:</span> <span>${toArabicNumerals(person.police_number)}</span></div>
                            <div class="info-item"><span>جهة العمل:</span> <span>${person.sub_department || '-'}</span></div>
                        </div>
                    </div>

                    <div class="ledgers-container">
                        ${ledgers.map(ledger => {
            const filteredFields = ledger.fields.filter(field => {
                const label = field.label.trim();
                const normalizedLabel = normalizeArabic(label);
                if (normalizedLabel === 'م' || label === 'م' || label === 'م.') return false;
                
                if (field.key === 'score') {
                    // Do not filter out evaluation score column
                } else {
                    if (ledger.id === 'secret-reports-ledger' && (field.key === 'fullName' || field.key === 'rank')) {
                        return false;
                    }
                    const forbiddenKeywords = ["الاسم", "اسم", "جهة العمل", "رقم الشرطة", "الدرجة", "رقم القيد", "الدرجات", "تاريخ التعيين"];
                    if (forbiddenKeywords.some(key => normalizeArabic(label).includes(normalizeArabic(key)))) return false;
                }
                
                // Hide column if ALL entries have empty value
                const hasAnyValue = ledger.entries.some(entry => {
                    const v = entry.values[field.key];
                    return v !== null && v !== undefined && v !== '' && v !== '-';
                });
                return hasAnyValue;
            });

            return `
                                <div class="ledger-section">
                                    <div class="ledger-title">${ledger.name}</div>
                                    <table>
                                        <thead>
                                            <tr>
                                                ${filteredFields.map(f => `<th>${f.label}</th>`).join('')}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${getSortedEntries(ledger).map(entry => `
                                                <tr>
                                                    ${filteredFields.map(field => {
                let val = entry.values[field.key];
                const isDateString = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val);
                const isDate = field.type === 'date' || isDateString;
                if (isDate && val) val = formatDateArabic(val);
                const isDuration = field.key === 'duration' || (typeof field.label === 'string' && (field.label.includes('المدة') || field.label.includes('مدة') || field.label.includes('مده')));
                if (isDuration && val !== null && val !== undefined && val !== '-' && val !== '') {
                    const parsed = parseInt(String(val), 10);
                    if (!isNaN(parsed)) val = parsed;
                }
                if (field.key === 'score' && val !== null && val !== undefined && val !== '-' && val !== '') {
                    const parsedVal = parseFloat(String(val));
                    if (!isNaN(parsedVal)) val = Math.round(parsedVal);
                }
                return `<td style="${isDate ? 'white-space: nowrap;' : ''}">${toArabicNumerals(val) || '-'}</td>`;
            }).join('')}
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            `;
        }).join('')}
                    </div>

                    <div class="footer-section">
                        ${print_settings?.footer_text ? `<div style="text-align: center; margin-bottom: 20px;">${print_settings.footer_text}</div>` : ''}
                    </div>
                    ${imagesHtml}
                </div>
            </body>
            </html>
        `);
        doc.close();
        printWindow.focus();

        setTimeout(() => {
            printWindow.print();
        }, 600);
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
            <Head title={`سجل - ${person.name}`} />

            {/* Toolbar - Same as PrintPreview */}
            <div className="no-print bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6 flex items-center justify-between sticky top-6 z-50 max-w-[1400px] mx-auto">
                <div className="flex items-center gap-4">
                    <button onClick={handleReturn} className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="العودة">
                        <ArrowRight className="w-5 h-5" />
                    </button>
                    <button onClick={handleClose} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600" title="إغلاق">
                        <X className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">
                        معاينة بيـــان الحـــالـــة الوظيفية - <Link href={route('personnel.view', person.id)} className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer">{person.name}</Link>
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors font-bold">
                        <Plus className="w-5 h-5" />
                        <span>إضافة صورة</span>
                        <input type="file" hidden accept="image/*" onChange={handleAddImage} />
                    </label>
                    <button onClick={handlePrint} className="flex items-center gap-2 bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-900 transition-colors font-bold shadow-lg shadow-slate-200">
                        <Printer className="w-5 h-5" />
                        <span>طباعة بيان الحالة الوظيفية</span>
                    </button>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="no-print bg-white rounded-xl shadow-sm border border-slate-200 p-3 mb-6 sticky top-[88px] z-40 max-w-[1400px] mx-auto">
                <div className="flex items-center gap-3 flex-wrap">
                    {/* Mode Buttons */}
                    <div className="flex items-center bg-slate-100 rounded-lg p-1 gap-1">
                        <button
                            onClick={() => { setFilterMode('year'); applyFilter('year', selectedYear); }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'year' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            <Calendar className="w-4 h-4" />
                            <span>سنة</span>
                        </button>
                        <button
                            onClick={() => { setFilterMode('year_range'); }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'year_range' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            <CalendarRange className="w-4 h-4" />
                            <span>من سنة لسنة</span>
                        </button>
                        <button
                            onClick={() => { setFilterMode('range'); }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'range' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            <CalendarRange className="w-4 h-4" />
                            <span>مدة</span>
                        </button>
                        <button
                            onClick={() => { setFilterMode('all'); applyFilter('all'); }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${filterMode === 'all' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                        >
                            <ListFilter className="w-4 h-4" />
                            <span>عرض الكل</span>
                        </button>
                    </div>

                    {/* Year Selector */}
                    {filterMode === 'year' && (
                        <div className="flex items-center gap-2">
                            <CreatableSelect
                                value={selectedOption}
                                onChange={(opt: any) => {
                                    if (opt) {
                                        const y = parseInt(opt.value);
                                        if (!isNaN(y)) {
                                            setSelectedYear(y);
                                            applyFilter('year', y);
                                        }
                                    }
                                }}
                                options={yearOptions}
                                placeholder="اختر السنة"
                                className="w-40 text-sm font-bold text-slate-700"
                                classNamePrefix="react-select"
                                formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                                styles={selectStyles}
                            />
                        </div>
                    )}

                    {/* Year Range Selector */}
                    {filterMode === 'year_range' && (
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-bold text-slate-600">من:</label>
                            <CreatableSelect
                                value={yearOptions.find(opt => opt.value === fromYear) || (fromYear ? { value: fromYear, label: toArabicNumerals(fromYear) } : null)}
                                onChange={(opt: any) => {
                                    if (opt) {
                                        const y = parseInt(opt.value);
                                        if (!isNaN(y)) setFromYear(y);
                                    }
                                }}
                                options={yearOptions}
                                placeholder="من سنة"
                                className="w-36 text-sm font-bold text-slate-700"
                                classNamePrefix="react-select"
                                formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                                styles={selectStyles}
                            />
                            <label className="text-sm font-bold text-slate-600">إلى:</label>
                            <CreatableSelect
                                value={yearOptions.find(opt => opt.value === toYear) || (toYear ? { value: toYear, label: toArabicNumerals(toYear) } : null)}
                                onChange={(opt: any) => {
                                    if (opt) {
                                        const y = parseInt(opt.value);
                                        if (!isNaN(y)) setToYear(y);
                                    }
                                }}
                                options={yearOptions}
                                placeholder="إلى سنة"
                                className="w-36 text-sm font-bold text-slate-700"
                                classNamePrefix="react-select"
                                formatCreateLabel={(inputValue) => `سنة ${inputValue}`}
                                styles={selectStyles}
                            />
                            <button
                                onClick={() => applyFilter('year_range', undefined, undefined, undefined, fromYear, toYear)}
                                className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
                            >
                                تطبيق
                            </button>
                        </div>
                    )}

                    {/* Date Range */}
                    {filterMode === 'range' && (
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-bold text-slate-600">من:</label>
                            <MyDatePicker
                                value={dateFrom}
                                onChange={(val) => setDateFrom(val)}
                                className="w-44"
                            />
                            <label className="text-sm font-bold text-slate-600">إلى:</label>
                            <MyDatePicker
                                value={dateTo}
                                onChange={(val) => setDateTo(val)}
                                className="w-44"
                            />
                            <button
                                onClick={() => applyFilter('range')}
                                disabled={!dateFrom || !dateTo}
                                className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                تطبيق
                            </button>
                        </div>
                    )}

                    {/* Current Filter Label */}
                    <div className="mr-auto flex items-center gap-2 text-sm font-bold text-slate-500">
                        {isFiltering && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                        <span>📋 الفترة: {filterLabel}</span>
                        <span className="text-slate-400">({toArabicNumerals(ledgers.reduce((sum, l) => sum + l.entries.length, 0))} سجل)</span>
                    </div>
                </div>
            </div>
            <div className="flex gap-6 max-w-[1500px] mx-auto overflow-visible">
                {/* Sidebar */}
                <div className="w-80 flex-shrink-0 no-print">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 sticky top-32">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Upload className="w-5 h-5 text-blue-500" />
                            تخصيص الصور
                        </h3>

                        {placedImages.length === 0 ? (
                            <div className="text-center py-8 px-4 border-2 border-dashed border-slate-200 rounded-xl">
                                <p className="text-sm text-slate-500">لا توجد صور مضافة. يمكنك إضافة شعار أو ختم.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {placedImages.map((img, i) => (
                                    <div key={img.id} onClick={(e) => { e.stopPropagation(); setSelectedId(img.id); }} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedId === img.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white rounded border border-slate-200 p-1">
                                                <img src={img.src} alt="" className="w-full h-full object-contain" />
                                            </div>
                                            <span className="text-sm font-medium text-slate-700">صورة #{i + 1}</span>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); deleteImage(img.id); }} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Preview Area */}
                <div className="flex-1 overflow-visible flex flex-col items-center" onClick={() => setSelectedId(null)}>
                    <div style={{ position: 'relative' }}>
                        <div ref={previewRef} className="printable-wrapper active-report shadow-2xl bg-white"
                            style={{ width: '297mm', minHeight: '210mm', position: 'relative', padding: '35mm 15mm 15mm', boxSizing: 'border-box' }}>

                            {/* Header */}
                            <div className="report-header text-center-im mb-10 pb-4">
                                <h2 className="text-2xl font-black inline-block border-b-2 border-black pb-1 px-8">بيـــان الحـــالـــة الوظيفية <span className="text-lg font-bold">( {filterLabel} )</span></h2>
                            </div>

                            {/* Personnel Info Section */}
                            <div className="mb-8 text-black border-2 border-black p-4 rounded-lg bg-slate-50">
                                <div className="flex justify-between">
                                    <div className="flex flex-col gap-3">
                                        <div className="flex gap-2"><span className="font-black text-lg">الاســــــــم:</span><Link href={route('personnel.view', person.id)} className="text-lg font-bold hover:text-blue-600 hover:underline print:text-black print:no-underline">{person.name}</Link></div>
                                        <div className="flex gap-2"><span className="font-black text-lg">رقم الشرطة :</span><span className="text-lg font-bold">{toArabicNumerals(person.police_number)}</span></div>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex gap-2"><span className="font-black text-lg">الدرجــــــة :</span><span className="text-lg font-bold">{person.rank || '-'}</span></div>
                                        <div className="flex gap-2"><span className="font-black text-lg">جهة العمل :</span><span className="text-lg font-bold">{person.sub_department || '-'}</span></div>
                                    </div>
                                </div>
                            </div>

                            {/* Ledgers Sections */}
                            <div className="space-y-6">
                                {ledgers.length > 0 ? (
                                    ledgers.map((ledger) => {
                                        const filteredFields = ledger.fields.filter(field => {
                                            const label = field.label.trim();
                                            const normalizedLabel = normalizeArabic(label);
                                            if (normalizedLabel === 'م' || label === 'م' || label === 'م.') return false;
                                            
                                            if (field.key === 'score') {
                                                // Do not filter out evaluation score column
                                            } else {
                                                if (ledger.id === 'secret-reports-ledger' && (field.key === 'fullName' || field.key === 'rank')) {
                                                    return false;
                                                }
                                                const forbiddenKeywords = ["الاسم", "اسم", "جهة العمل", "رقم الشرطة", "الدرجة", "رقم القيد", "الدرجات", "تاريخ التعيين"];
                                                if (forbiddenKeywords.some(key => normalizeArabic(label).includes(normalizeArabic(key)))) return false;
                                            }
                                            
                                            // Hide column if ALL entries have empty value
                                            const hasAnyValue = ledger.entries.some(entry => {
                                                const v = entry.values[field.key];
                                                return v !== null && v !== undefined && v !== '' && v !== '-';
                                            });
                                            return hasAnyValue;
                                        });

                                        return (
                                            <div key={ledger.id} className="ledger-entry-item">
                                                <div className="flex justify-center items-center mb-3 border-b-2 border-black bg-slate-100 py-1">
                                                    <h4 className="text-xl font-black m-0 text-center">{ledger.name}</h4>
                                                </div>
                                                <table className="master-print-table">
                                                    <thead>
                                                        <tr>
                                                            {filteredFields.map((field) => (
                                                                <th key={field.key}>{field.label}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {getSortedEntries(ledger).map((entry, idx) => (
                                                            <tr key={entry.id}>
                                                                {filteredFields.map((field) => {
                                                                    let val = entry.values[field.key];
                                                                    const isDateString = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val);
                                                                    const isDate = field.type === 'date' || isDateString;
                                                                    if (isDate && val) val = formatDateArabic(val);
                                                                    const isDuration = field.key === 'duration' || (typeof field.label === 'string' && (field.label.includes('المدة') || field.label.includes('مدة') || field.label.includes('مده')));
                                                                    if (isDuration && val !== null && val !== undefined && val !== '-' && val !== '') {
                                                                        const parsed = parseInt(String(val), 10);
                                                                        if (!isNaN(parsed)) val = parsed;
                                                                    }
                                                                    if (field.key === 'score' && val !== null && val !== undefined && val !== '-' && val !== '') {
                                                                        const parsedVal = parseFloat(String(val));
                                                                        if (!isNaN(parsedVal)) val = Math.round(parsedVal);
                                                                    }
                                                                    return <td key={field.key} style={{ whiteSpace: isDate ? 'nowrap' : 'normal' }}>{toArabicNumerals(val) || '-'}</td>;
                                                                })}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center min-h-[400px] border-4 border-dashed border-gray-100 rounded-3xl print:border-gray-300">
                                        <p className="text-gray-300 font-black text-3xl print:text-gray-500">لا توجد سجلات متاحة</p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="report-footer mt-12 pt-10 border-t-4 border-black text-black">
                                {print_settings?.footer_text && (
                                    <p className="text-center text-lg text-gray-600 mb-6 font-bold">{print_settings.footer_text}</p>
                                )}
                            </div>

                            {/* Placed Images (Hidden handles in print) */}
                            {placedImages.map(img => (
                                <img key={img.id} src={img.src} alt="" style={{ position: 'absolute', left: `${img.x}%`, top: `${img.y}%`, width: `${img.w}%`, height: `${img.h}%`, objectFit: 'fill', pointerEvents: 'none' }} />
                            ))}
                        </div>

                        {/* Interactive Handles (No-Print) */}
                        {placedImages.map(img => {
                            const isSelected = selectedId === img.id;
                            const hStyle: React.CSSProperties = { position: 'absolute', width: 10, height: 10, backgroundColor: '#2563eb', border: '1px solid white', borderRadius: 2, zIndex: 10 };
                            return (
                                <div key={img.id} className="no-print" style={{ position: 'absolute', left: `${img.x}%`, top: `${img.y}%`, width: `${img.w}%`, height: `${img.h}%`, border: isSelected ? '2px dashed #2563eb' : 'none', cursor: 'move', zIndex: 5 }} onMouseDown={e => startDrag(e, img.id, 'drag')} onClick={e => { e.stopPropagation(); setSelectedId(img.id); }}>
                                    {isSelected && (
                                        <>
                                            <div style={{ ...hStyle, top: -5, left: -5, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tl')} />
                                            <div style={{ ...hStyle, top: -5, right: -5, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tr')} />
                                            <div style={{ ...hStyle, bottom: -5, left: -5, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-bl')} />
                                            <div style={{ ...hStyle, bottom: -5, right: -5, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-br')} />
                                            <div style={{ ...hStyle, top: '50%', right: -5, marginTop: -5, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-r')} />
                                            <div style={{ ...hStyle, top: '50%', left: -5, marginTop: -5, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-l')} />
                                            <div style={{ ...hStyle, left: '50%', top: -5, marginLeft: -5, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-t')} />
                                            <div style={{ ...hStyle, left: '50%', bottom: -5, marginLeft: -5, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-b')} />
                                            <div style={{ position: 'absolute', top: -25, left: '50%', transform: 'translateX(-50%)', backgroundColor: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold', cursor: 'pointer' }} onClick={e => { e.stopPropagation(); deleteImage(img.id); }}>حذف</div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

                /* Global CSS Variables Fix for Print */
                @media print {
                    @page {
                        size: A4 landscape;
                        margin-top: 10mm;
                        margin-bottom: 10mm;
                        margin-left: 0;
                        margin-right: 0;
                    }
                    @page:first {
                        margin-top: 0;
                    }
                    body * {
                        visibility: hidden !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    /* ONLY show the wrapper and its children */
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
                        width: 297mm !important;
                        height: auto !important;
                        min-height: 210mm !important;
                        overflow: visible !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    /* Reset Tailwind Modern Colors for Browser Compatibility - FORCE EXACT HEX */
                    .bg-gray-100, .master-print-table th { 
                        background-color: #edf2f7 !important; 
                        box-shadow: inset 0 0 0 1000px #edf2f7 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .bg-gray-50, .master-print-table tr.bg-gray-50 { 
                        background-color: #f8fafc !important; 
                        box-shadow: inset 0 0 0 1000px #f8fafc !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .bg-white, .master-print-table tr.bg-white { 
                        background-color: #ffffff !important; 
                        box-shadow: inset 0 0 0 1000px #ffffff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                }



                @media print {
                    .ledger-entry-item {
                        page-break-inside: auto !important;
                    }
                }

                .master-print-table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 2px solid #000;
                    background-color: #fff;
                    table-layout: fixed;
                    word-wrap: break-word;
                }

                .master-print-table th, .master-print-table td {
                    border: 1.2px solid #000;
                    padding: 10px 4px;
                    font-size: 13px;
                    text-align: center !important;
                    vertical-align: middle;
                    line-height: 1.4;
                    color: #000 !important;
                    font-weight: bold;
                    word-wrap: break-word;
                }

                .master-print-table th {
                    border-bottom: 2px solid #000;
                    color: #000 !important;
                }

                .report-header *, .report-footer *, .ledger-entry-item h4 {
                    color: #000 !important;
                }

                .ledger-entry-item {
                    margin-bottom: 30px;
                }

                /* Page Numbering */
                @media print {
                    body {
                        counter-reset: pageNumber 0;
                    }
                    .page-footer-number {
                        display: block !important;
                        position: fixed;
                        bottom: 8mm;
                        left: 0;
                        right: 0;
                        text-align: center;
                        font-size: 12px;
                        color: #000 !important;
                        font-weight: bold;
                        counter-increment: pageNumber;
                    }
                    .page-footer-number::after {
                        content: counter(pageNumber);
                    }
                }
                .page-footer-number {
                    display: none;
                }
            `}} />
        </div>
    );
}
