import { useState, useEffect, useRef, useMemo } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Printer, Trash2, Plus, Upload, X, ArrowRight, Loader2, Type, Move, Layout, Square } from 'lucide-react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { type SharedData, Department } from '@/types';

interface PlacedElement {
    id: string;
    type: 'image' | 'text';
    content: string; // src for image, text content for text
    x: number;
    y: number;
    w: number;
    h: number;
    fontSize?: number;
    fontWeight?: string;
    color?: string;
    location?: 'top' | 'middle' | 'bottom';
}

interface DragState {
    active: boolean;
    id: string;
    mode: 'drag' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'resize-r' | 'resize-l' | 'resize-t' | 'resize-b';
    startMouseX: number;
    startMouseY: number;
    startImgX: number;
    startImgY: number;
    startImgW: number;
    startImgH: number;
}

interface PageProps {
    print_settings?: Department;
    filters: any;
}

export default function PrintPreview({ print_settings, filters }: PageProps) {
    const [previewData, setPreviewData] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
    const overlayRef = useRef<HTMLDivElement>(null);
    const tableContainerRef = useRef<HTMLDivElement>(null);

    // Element Placement States
    const [placedElements, setPlacedElements] = useState<PlacedElement[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const dragRef = useRef<DragState | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsFetching(true);
        try {
            const params = new URLSearchParams(filters);
            params.set('length', '-1');
            params.set('order_by_rank', 'true');

            const response = await fetch(`${route('persons.all')}?${params.toString()}`);
            if (!response.ok) throw new Error('Failed to fetch data');

            const result = await response.json();
            let allData = result.data || [];

            const from = parseInt(filters.limit_from) || 1;
            const to = parseInt(filters.limit_to) || allData.length;
            const slicedData = allData.slice(from - 1, to);

            if (slicedData.length === 0) {
                toast.error('لا توجد بيانات للمعاينه في النطاق المحدد');
            }

            setPreviewData(slicedData);
        } catch (error) {
            console.error('Preview Error:', error);
            toast.error('حدث خطأ أثناء تحميل البيانات');
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!dragRef.current || !dragRef.current.active || !overlayRef.current) return;
            const d = dragRef.current;
            const container = overlayRef.current.getBoundingClientRect();
            const dx = ((e.clientX - d.startMouseX) / container.width) * 100;
            const dy = ((e.clientY - d.startMouseY) / container.height) * 100;

            setPlacedElements(prev => prev.map(el => {
                if (el.id !== d.id) return el;
                if (d.mode === 'drag') return { ...el, x: d.startImgX + dx, y: d.startImgY + dy };
                if (d.mode === 'resize-br') return { ...el, w: Math.max(2, d.startImgW + dx), h: Math.max(2, d.startImgH + dy) };
                if (d.mode === 'resize-bl') return { ...el, x: d.startImgX + dx, w: Math.max(2, d.startImgW - dx), h: Math.max(2, d.startImgH + dy) };
                if (d.mode === 'resize-tr') return { ...el, y: d.startImgY + dy, w: Math.max(2, d.startImgW + dx), h: Math.max(2, d.startImgH - dy) };
                if (d.mode === 'resize-tl') return { ...el, x: d.startImgX + dx, y: d.startImgY + dy, w: Math.max(2, d.startImgW - dx), h: Math.max(2, d.startImgH - dy) };
                if (d.mode === 'resize-r') return { ...el, w: Math.max(2, d.startImgW + dx) };
                if (d.mode === 'resize-b') return { ...el, h: Math.max(2, d.startImgH + dy) };
                if (d.mode === 'resize-l') return { ...el, w: Math.max(2, d.startImgW - dx), x: d.startImgX + dx };
                if (d.mode === 'resize-t') return { ...el, h: Math.max(2, d.startImgH - dy), y: d.startImgY + dy };
                return el;
            }));
        };
        const onUp = () => { if (dragRef.current) dragRef.current.active = false; };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    }, []);

    const startDrag = (e: React.MouseEvent, id: string, mode: DragState['mode']) => {
        e.preventDefault(); e.stopPropagation();
        const el = placedElements.find(i => i.id === id);
        if (!el) return;
        dragRef.current = {
            active: true, id, mode,
            startMouseX: e.clientX, startMouseY: e.clientY,
            startImgX: el.x, startImgY: el.y,
            startImgW: el.w, startImgH: el.h,
        };
        setSelectedId(id);
    };

    const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (re) => {
                const newEl: PlacedElement = {
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'image',
                    content: re.target?.result as string,
                    x: 10, y: 2, w: 15, h: 10,
                    location: 'top'
                };
                setPlacedElements([...placedElements, newEl]);
                setSelectedId(newEl.id);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddText = () => {
        const newEl: PlacedElement = {
            id: Math.random().toString(36).substr(2, 9),
            type: 'text',
            content: 'نص جديد',
            x: 10, y: 2, w: 20, h: 5,
            fontSize: 16,
            fontWeight: 'bold',
            color: '#000000',
            location: 'top'
        };
        setPlacedElements([...placedElements, newEl]);
        setSelectedId(newEl.id);
    };

    const deleteElement = (id: string) => {
        setPlacedElements(placedElements.filter(el => el.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const updateTextContent = (id: string, text: string) => {
        setPlacedElements(prev => prev.map(el => el.id === id ? { ...el, content: text } : el));
    };

    const updateFontSize = (id: string, size: number) => {
        setPlacedElements(prev => prev.map(el => el.id === id ? { ...el, fontSize: size } : el));
    };

    const updateLocation = (id: string, loc: 'top' | 'middle' | 'bottom') => {
        setPlacedElements(prev => prev.map(el => {
            if (el.id !== id) return el;
            let newY = el.y;
            if (loc === 'top') newY = 2;
            if (loc === 'middle') newY = 45;
            if (loc === 'bottom') newY = 90;
            return { ...el, location: loc, y: newY };
        }));
    };

    // Build pages with variable capacity:
    // - First/Last pages have 40mm header/footer space → fewer rows
    // - Middle pages have full page available → more rows
    const buildPages = (data: any[]) => {
        const onlyPageCap = orientation === 'landscape' ? 12 : 22;
        const firstPageCap = orientation === 'landscape' ? 17 : 27;
        const lastPageCap = orientation === 'landscape' ? 17 : 27;
        const middlePageCap = orientation === 'landscape' ? 22 : 32;

        if (data.length === 0) return [{ rows: [], startIdx: 0 }];
        if (data.length <= onlyPageCap) return [{ rows: data, startIdx: 0 }];

        // If the data length is slightly above onlyPageCap, but fits on 2 pages (first + last page)
        // We can just split it in half!
        if (data.length <= onlyPageCap * 2) {
            const half = Math.ceil(data.length / 2);
            return [
                { rows: data.slice(0, half), startIdx: 0 },
                { rows: data.slice(half), startIdx: half }
            ];
        }

        const pages: { rows: any[]; startIdx: number }[] = [];
        let i = 0;

        // Place First Page
        const firstSlice = Math.min(firstPageCap, data.length - i - 1);
        pages.push({ rows: data.slice(i, i + firstSlice), startIdx: i });
        i += firstSlice;

        // Place Middle Pages
        while (data.length - i > lastPageCap) {
            const rem = data.length - i;
            const middleSlice = Math.min(middlePageCap, rem - 1);
            pages.push({ rows: data.slice(i, i + middleSlice), startIdx: i });
            i += middleSlice;
        }

        // Place Last Page
        if (i < data.length) {
            pages.push({ rows: data.slice(i), startIdx: i });
        }

        return pages;
    };

    const handlePrint = () => {
        const pagesArray = buildPages(previewData);
        const totalPages = pagesArray.length;

        const allPagesHtml = pagesArray.map((page, pageIdx) => {
            const tableRowsHtml = page.rows.map((p, idx) => {
                const overallIndex = page.startIdx + idx;
                return `
                    <tr>
                        <td style="border: 1.1px solid #000; border-right: 2.5px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 14px;">${toArabicNumerals(overallIndex + (parseInt(filters.limit_from) || 1))}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 14px;">${toArabicNumerals(p.police_number || '-')}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 13px;">${p.rank || '-'}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 10px; text-align: right; font-weight: bold; font-size: 15px;">${p.name}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 13px;">${p.sub_department || '-'}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 14px;">${toArabicNumerals(p.age || '-')}</td>
                        <td style="border: 1.1px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 13px;">${p.hire_date ? formatDateArabic(p.hire_date) : '-'}</td>
                        <td style="border: 1.1px solid #000; border-left: 2.5px solid #000; padding: 6px 5px; text-align: center; font-weight: bold; font-size: 13px;">${p.status?.label || '-'}</td>
                    </tr>
                `;
            }).join('');

            const overlayHtml = placedElements.filter(el => {
                if (el.location === 'top') return pageIdx === 0;
                if (el.location === 'bottom') return pageIdx === totalPages - 1;
                return true;
            }).map(el => {
                if (el.type === 'image') {
                    return `<img src="${el.content}" class="fixed-element" style="left: ${el.x}%; top: ${el.y}%; width: ${el.w}%; height: ${el.h}%; object-fit: fill;">`;
                } else {
                    return `<div class="fixed-element" style="left: ${el.x}%; top: ${el.y}%; width: ${el.w}%; height: ${el.h}%; font-size: ${el.fontSize}px; font-weight: ${el.fontWeight}; color: ${el.color}; display: flex; align-items: center; justify-content: center; white-space: pre-wrap; word-break: break-word; text-align: center;">${el.content.replace(/\n/g, '<br/>')}</div>`;
                }
            }).join('');

            const isFirst = pageIdx === 0;
            const isLast = pageIdx === totalPages - 1;
            const topPad = isFirst ? 40 : 2;
            const bottomPad = isLast ? 40 : 2;
            return `
                <div class="print-page">
                    ${overlayHtml}
                    <div style="padding-top: ${topPad}mm; padding-bottom: ${bottomPad}mm; padding-left: 5mm; padding-right: 5mm; height: 100%; box-sizing: border-box;">
                        <table dir="rtl" style="width: 100%; border-collapse: collapse; border: none; table-layout: fixed;">
                            <thead>
                                <tr>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; border-right: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 4%; -webkit-print-color-adjust: exact;">م</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 10%; -webkit-print-color-adjust: exact;">رقم</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 12%; -webkit-print-color-adjust: exact;">الدرجة</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 35%; -webkit-print-color-adjust: exact;">الأسم</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 15%; -webkit-print-color-adjust: exact;">الجهة</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 7%; -webkit-print-color-adjust: exact;">العمر</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 10%; -webkit-print-color-adjust: exact;">التعيين</th>
                                    <th style="border: 1.2px solid #000; border-top: 2.5px solid #000; border-left: 2.5px solid #000; background: #f8fafc !important; padding: 12px 5px; font-weight: bold; font-size: 15px; width: 7%; -webkit-print-color-adjust: exact;">الحالة</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tableRowsHtml}
                            </tbody>
                        </table>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const iframe = document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc) return;
        doc.open();
        doc.write(`
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <title>كشف أسماء الأفراد</title>
                <style>
                    @page {
                        size: A4 ${orientation};
                        margin: 0;
                    }
                    body {
                        font-family: 'Arial', sans-serif;
                        margin: 0;
                        padding: 0;
                        background: white;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                        width: ${orientation === 'landscape' ? '297mm' : '210mm'};
                    }
                    .print-page {
                        page-break-after: always;
                        width: ${orientation === 'landscape' ? '297mm' : '210mm'};
                        height: ${orientation === 'landscape' ? '210mm' : '297mm'};
                        position: relative;
                        overflow: hidden;
                    }
                    .print-page:last-child {
                        page-break-after: avoid;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        border: none;
                        table-layout: fixed;
                        position: relative;
                        z-index: 1;
                    }
                    th {
                        border: 1.2px solid #000;
                        background: #f8fafc !important;
                        padding: 12px 6px;
                        font-weight: bold;
                        font-size: 15px;
                        color: #000;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                        border-top: 2.5px solid #000;
                    }
                    th:first-child, td:first-child { border-right: 2.5px solid #000; }
                    th:last-child, td:last-child { border-left: 2.5px solid #000; }
                    tbody tr:last-child td { border-bottom: 2.5px solid #000; }
                    td {
                        border: 1.2px solid #000;
                        padding: 10px 6px;
                        text-align: center;
                        font-weight: bold;
                        font-size: 14px;
                        word-wrap: break-word;
                        color: #000;
                    }
                    .fixed-element {
                        position: absolute;
                        pointer-events: none;
                        z-index: 1000;
                    }
                </style>
            </head>
            <body>
                ${allPagesHtml}
            </body>
            </html>
        `);
        doc.close();

        setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            setTimeout(() => document.body.removeChild(iframe), 1000);
        }, 600);
    };

    return (
        <DashboardLayout>
            <Head title="معاينة الطباعة" />
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
                <div className="max-w-[1400px] mx-auto">
                    {/* Toolbar */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 mb-6 flex items-center justify-between sticky top-6 z-50">
                        <div className="flex items-center gap-4">
                            <button onClick={() => window.history.back()} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-700 dark:text-slate-300">
                                <ArrowRight className="w-5 h-5" />
                            </button>
                            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">معاينة كشف الأفراد</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <button onClick={handleAddText} className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors font-bold border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
                                <Type className="w-5 h-5" />
                                <span>إضافة نص</span>
                            </button>
                            <label className="flex items-center gap-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors font-bold border border-blue-100 dark:border-blue-500/20 shadow-sm">
                                <Plus className="w-5 h-5" />
                                <span>إضافة صورة</span>
                                <input type="file" hidden accept="image/*" onChange={handleAddImage} />
                            </label>
                            <button
                                onClick={() => setOrientation(orientation === 'landscape' ? 'portrait' : 'landscape')}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all duration-200 font-bold border border-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 dark:border-slate-600"
                            >
                                {orientation === 'landscape' ? <Layout className="w-4 h-4" /> : <Square className="w-4 h-4 rotate-90" />}
                                {orientation === 'landscape' ? 'وضع طولي' : 'وضع عرضي'}
                            </button>

                            <button
                                onClick={handlePrint}
                                disabled={isFetching || previewData.length === 0}
                                className="flex items-center gap-2 bg-slate-800 dark:bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-slate-900 dark:hover:bg-blue-700 transition-colors font-bold shadow-lg shadow-slate-200 dark:shadow-none ml-4 disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                <Printer className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                طباعة الكشف
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-6">
                        {/* Sidebar */}
                        <div className="w-[340px] flex-shrink-0">
                            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 sticky top-32 max-h-[calc(100vh-140px)] overflow-y-auto">
                                <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <Upload className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                                    تخصيص العناصر
                                </h3>

                                {placedElements.length === 0 ? (
                                    <div className="text-center py-8 px-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">لا توجد عناصر مضافة حالياً. يمكنك إضافة صورة، شعار، أو نص وتخصيصه في الصفحة.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {placedElements.map((el, i) => (
                                            <div key={el.id} onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }} className={`flex flex-col p-3 rounded-lg border cursor-pointer transition-all ${selectedId === el.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}`}>
                                                <div className="flex items-center justify-between w-full">
                                                    <div className="flex items-center gap-3 w-full">
                                                        <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                                                            {el.type === 'image' ? (
                                                                <img src={el.content} alt="" className="w-full h-full object-contain" />
                                                            ) : (
                                                                <Type className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate line-clamp-1">{el.type === 'image' ? `صورة #${i + 1}` : (el.content || 'بدون نص')}</span>
                                                            <span className="text-xs text-slate-500 dark:text-slate-400 block">{el.type === 'image' ? 'عنصر صوري' : 'عنصر نصي'}</span>
                                                        </div>
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors shrink-0 mr-1 border border-transparent hover:border-red-100 dark:hover:border-red-500/20">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {/* Element Editing Inline Form */}
                                                {selectedId === el.id && (
                                                    <div className="mt-3 pt-3 border-t border-blue-200/50 dark:border-blue-500/20 space-y-3" onClick={e => e.stopPropagation()}>
                                                        {el.type === 'text' && (
                                                            <>
                                                                <div className="space-y-1.5">
                                                                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">محتوى النص:</label>
                                                                    <textarea
                                                                        value={el.content}
                                                                        onChange={e => updateTextContent(el.id, e.target.value)}
                                                                        className="w-full text-sm p-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100 min-h-[60px]"
                                                                        placeholder="اكتب النص هنا..."
                                                                    />
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="space-y-1.5 flex-1">
                                                                        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">حجم الخط (px):</label>
                                                                        <input
                                                                            type="number"
                                                                            value={el.fontSize || 16}
                                                                            onChange={e => updateFontSize(el.id, parseInt(e.target.value))}
                                                                            className="w-full text-sm p-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                        <div className="space-y-1.5 flex-1 mt-2">
                                                            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">موضع العنصر (تكرار بكل صفحة):</label>
                                                            <select
                                                                value={el.location || 'middle'}
                                                                onChange={e => updateLocation(el.id, e.target.value as any)}
                                                                className="w-full text-sm p-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
                                                            >
                                                                <option value="top">ترويسة أعلى (Top Header)</option>
                                                                <option value="middle">وسط الصفحة حر (Middle)</option>
                                                                <option value="bottom">تذييل أسفل (Bottom Footer)</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-100 dark:border-amber-500/20">
                                    <h4 className="text-sm font-bold text-amber-800 dark:text-amber-500 mb-2">تعليمات التنسيق:</h4>
                                    <ul className="text-[12px] text-amber-700 dark:text-amber-400/90 space-y-1 list-disc list-inside text-right">
                                        <li>اضغط على العنصر لتحديده وتعديله</li>
                                        <li>للنصوص: يمكنك تعديل المحتوى والحجم من القائمة</li>
                                        <li>اسحب العناصر لتغيير مكانها</li>
                                        <li>اسحب زوايا المربع الأزرق لتغيير حجم الإطار</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Preview Area */}
                        <div className="flex-1 overflow-x-auto p-12 bg-slate-100/50 dark:bg-slate-900/50 min-h-[calc(100vh-140px)] flex flex-col items-center gap-10 custom-scrollbar" onClick={() => setSelectedId(null)}>
                            {isFetching ? (
                                <div className="flex flex-col items-center justify-center h-64 gap-4">
                                    <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                                    <p className="text-slate-500 font-bold">جاري تجهيز بيانات المعاينة...</p>
                                </div>
                            ) : (() => {
                                const pagesArray = buildPages(previewData);
                                const totalPages = pagesArray.length;

                                return pagesArray.map((chunk, pageIdx) => (
                                    <div key={pageIdx} className="relative group/page" style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.1))' }}>
                                        {/* Page Number Indicator */}
                                        <div className="absolute -left-16 top-0 bg-white/80 dark:bg-slate-800/80 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold text-xs shadow-sm">
                                            صفحة {toArabicNumerals(pageIdx + 1)}
                                        </div>

                                        <div className="print-page bg-white" style={{
                                            width: orientation === 'landscape' ? '297mm' : '210mm',
                                            height: orientation === 'landscape' ? '210mm' : '297mm',
                                            border: '1px solid #e2e8f0',
                                            transition: 'all 0.3s ease-in-out',
                                        }}>
                                            {/* Design Overlay (Repeated on every page) */}
                                            <div ref={pageIdx === 0 ? overlayRef : null} style={{ // Only attach ref to the first page for drag calculations
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                width: '100%',
                                                height: '100%',
                                                pointerEvents: 'none',
                                                zIndex: 20,
                                            }}>
                                                {/* Render Placed Elements: top=first page only, bottom=last page only, middle=all pages */}
                                                {placedElements.filter(el => {
                                                    if (el.location === 'top') return pageIdx === 0;
                                                    if (el.location === 'bottom') return pageIdx === totalPages - 1;
                                                    return true;
                                                }).map(el => (
                                                    el.type === 'image' ? (
                                                        <img
                                                            key={`${pageIdx}-${el.id}`}
                                                            src={el.content}
                                                            alt=""
                                                            style={{ position: 'absolute', left: `${el.x}%`, top: `${el.y}%`, width: `${el.w}%`, height: `${el.h}%`, objectFit: 'fill', pointerEvents: 'none', zIndex: 10 }}
                                                        />
                                                    ) : (
                                                        <div
                                                            key={`${pageIdx}-${el.id}`}
                                                            style={{
                                                                position: 'absolute',
                                                                left: `${el.x}%`,
                                                                top: `${el.y}%`,
                                                                width: `${el.w}%`,
                                                                height: `${el.h}%`,
                                                                fontSize: `${el.fontSize || 16}px`,
                                                                fontWeight: el.fontWeight || 'bold',
                                                                color: el.color || '#000000',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                pointerEvents: 'none',
                                                                whiteSpace: 'pre-wrap',
                                                                wordBreak: 'break-word',
                                                                textAlign: 'center',
                                                                userSelect: 'none',
                                                                zIndex: 10
                                                            }}
                                                        >
                                                            {el.content}
                                                        </div>
                                                    )
                                                ))}

                                                {/* Interactive Handles (Shared State) */}
                                                {placedElements.filter(el => {
                                                    if (el.location === 'top') return pageIdx === 0;
                                                    if (el.location === 'bottom') return pageIdx === totalPages - 1;
                                                    return true;
                                                }).map(el => {
                                                    const isSelected = selectedId === el.id;
                                                    const isEditing = editingId === el.id;
                                                    const hStyle: React.CSSProperties = { position: 'absolute', width: 8, height: 8, backgroundColor: '#2563eb', border: '1px solid white', borderRadius: 2, zIndex: 20 };
                                                    return (
                                                        <div
                                                            key={`handle-${pageIdx}-${el.id}`}
                                                            className="drag-handle-ui group"
                                                            style={{
                                                                position: 'absolute',
                                                                left: `${el.x}%`,
                                                                top: `${el.y}%`,
                                                                width: `${el.w}%`,
                                                                height: `${el.h}%`,
                                                                border: isSelected ? '2px dashed #2563eb' : '2px solid transparent',
                                                                cursor: isEditing ? 'auto' : 'move',
                                                                zIndex: isSelected ? 30 : 20,
                                                                pointerEvents: 'auto' // Re-enable pointer events for handles
                                                            }}
                                                            onMouseDown={e => {
                                                                if (!isEditing) startDrag(e, el.id, 'drag');
                                                            }}
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                setSelectedId(el.id);
                                                            }}
                                                            onDoubleClick={e => {
                                                                if (el.type === 'text') {
                                                                    e.stopPropagation();
                                                                    setEditingId(el.id);
                                                                }
                                                            }}
                                                        >
                                                            {/* Inline Editing Textarea */}
                                                            {isEditing && el.type === 'text' && pageIdx === 0 && ( // Only edit on page 1 for focus
                                                                <textarea
                                                                    autoFocus
                                                                    value={el.content}
                                                                    onChange={e => updateTextContent(el.id, e.target.value)}
                                                                    onBlur={() => setEditingId(null)}
                                                                    onMouseDown={e => e.stopPropagation()} // Allow clicking inside text to select characters
                                                                    style={{
                                                                        width: '100%',
                                                                        height: '100%',
                                                                        background: 'rgba(255, 255, 255, 0.9)',
                                                                        border: 'none',
                                                                        outline: 'none',
                                                                        resize: 'none',
                                                                        fontSize: `${el.fontSize || 16}px`,
                                                                        fontWeight: el.fontWeight || 'bold',
                                                                        color: el.color || '#000',
                                                                        textAlign: 'center',
                                                                        display: 'block'
                                                                    }}
                                                                />
                                                            )}

                                                            {/* Hover border hint */}
                                                            {!isSelected && !isEditing && (
                                                                <div className="absolute inset-0 border-2 border-dashed border-slate-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                                            )}

                                                            {isSelected && !isEditing && pageIdx === 0 && ( // Handles only on first page to keep UI clean
                                                                <>
                                                                    <div style={{ ...hStyle, top: -4, left: -4, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-tl')} />
                                                                    <div style={{ ...hStyle, top: -4, right: -4, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-tr')} />
                                                                    <div style={{ ...hStyle, bottom: -4, left: -4, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-bl')} />
                                                                    <div style={{ ...hStyle, bottom: -4, right: -4, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-br')} />
                                                                    <div style={{ ...hStyle, top: '50%', right: -4, marginTop: -4, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-r')} />
                                                                    <div style={{ ...hStyle, top: '50%', left: -4, marginTop: -4, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-l')} />
                                                                    <div style={{ ...hStyle, left: '50%', top: -4, marginLeft: -4, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-t')} />
                                                                    <div style={{ ...hStyle, left: '50%', bottom: -4, marginLeft: -4, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, el.id, 'resize-b')} />
                                                                    <div
                                                                        style={{ position: 'absolute', top: -30, left: '50%', transform: 'translateX(-50%)', backgroundColor: '#ef4444', color: 'white', padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                                        onClick={e => { e.stopPropagation(); deleteElement(el.id); }}
                                                                        onMouseDown={e => e.stopPropagation()}
                                                                    >
                                                                        <Trash2 className="w-3 h-3" />
                                                                        حذف
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {/* Data Table Content */}
                                            <div style={{
                                                paddingTop: pageIdx === 0 ? '40mm' : '2mm',
                                                paddingBottom: pageIdx === totalPages - 1 ? '40mm' : '2mm',
                                                paddingLeft: '5mm',
                                                paddingRight: '5mm',
                                                height: '100%',
                                                boxSizing: 'border-box'
                                            }}>
                                                <table dir="rtl" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', tableLayout: 'fixed' }}>
                                                    <thead>
                                                        <tr>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', borderRight: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '4%', color: '#000' }}>م</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '10%', color: '#000' }}>رقم</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '12%', color: '#000' }}>الدرجة</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '35%', color: '#000' }}>الأسم</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '15%', color: '#000' }}>الجهة</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '7%', color: '#000' }}>العمر</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '10%', color: '#000' }}>التعيين</th>
                                                            <th style={{ border: '1.2px solid #000', borderTop: '2.5px solid #000', borderLeft: '2.5px solid #000', background: '#f8fafc', padding: '12px 5px', fontWeight: 'bold', fontSize: '15px', width: '7%', color: '#000' }}>الحالة</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {chunk.rows.map((p, idx) => {
                                                            const overallIndex = chunk.startIdx + idx;
                                                            return (
                                                                <tr key={overallIndex}>
                                                                    <td style={{ border: '1.1px solid #000', borderRight: '2.5px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{toArabicNumerals(overallIndex + (parseInt(filters.limit_from) || 1))}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{toArabicNumerals(p.police_number || '-')}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '13px', color: '#000' }}>{p.rank || '-'}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 10px', textAlign: 'right', fontWeight: 'bold', fontSize: '15px', color: '#000' }}>{p.name}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '13px', color: '#000' }}>{p.sub_department || '-'}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{toArabicNumerals(p.age || '-')}</td>
                                                                    <td style={{ border: '1.1px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '13px', color: '#000' }}>{p.hire_date ? formatDateArabic(p.hire_date) : '-'}</td>
                                                                    <td style={{ border: '1.1px solid #000', borderLeft: '2.5px solid #000', padding: '6px 5px', textAlign: 'center', fontWeight: 'bold', fontSize: '13px', color: '#000' }}>{p.status?.label || '-'}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                ));
                            })()}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
