import { useState, useEffect, useRef, useMemo } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { Printer, Trash2, Plus, Upload, X, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { type SharedData, Department } from '@/types';

interface PlacedImage {
    id: string;
    src: string;
    x: number;
    y: number;
    w: number;
    h: number;
}

interface DragState {
    active: boolean;
    id: string;
    mode: 'drag' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl';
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
    const previewRef = useRef<HTMLDivElement>(null);

    // Image Placement States
    const [placedImages, setPlacedImages] = useState<PlacedImage[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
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
            if (!dragRef.current || !dragRef.current.active || !previewRef.current) return;
            const d = dragRef.current;
            const container = previewRef.current.getBoundingClientRect();
            const dx = ((e.clientX - d.startMouseX) / container.width) * 100;
            const dy = ((e.clientY - d.startMouseY) / container.height) * 100;

            setPlacedImages(prev => prev.map(img => {
                if (img.id !== d.id) return img;
                if (d.mode === 'drag') return { ...img, x: d.startImgX + dx, y: d.startImgY + dy };
                if (d.mode === 'resize-br') return { ...img, w: Math.max(2, d.startImgW + dx), h: Math.max(2, d.startImgH + dy) };
                if (d.mode === 'resize-bl') return { ...img, x: d.startImgX + dx, w: Math.max(2, d.startImgW - dx), h: Math.max(2, d.startImgH + dy) };
                if (d.mode === 'resize-tr') return { ...img, y: d.startImgY + dy, w: Math.max(2, d.startImgW + dx), h: Math.max(2, d.startImgH - dy) };
                if (d.mode === 'resize-tl') return { ...img, x: d.startImgX + dx, y: d.startImgY + dy, w: Math.max(2, d.startImgW - dx), h: Math.max(2, d.startImgH - dy) };
                return img;
            }));
        };
        const onUp = () => { if (dragRef.current) dragRef.current.active = false; };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    }, []);

    const startDrag = (e: React.MouseEvent, id: string, mode: DragState['mode']) => {
        e.preventDefault(); e.stopPropagation();
        const img = placedImages.find(i => i.id === id);
        if (!img) return;
        dragRef.current = {
            active: true, id, mode,
            startMouseX: e.clientX, startMouseY: e.clientY,
            startImgX: img.x, startImgY: img.y,
            startImgW: img.w, startImgH: img.h,
        };
        setSelectedId(id);
    };

    const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (re) => {
                const newImg: PlacedImage = {
                    id: Math.random().toString(36).substr(2, 9),
                    src: re.target?.result as string,
                    x: 10, y: 10, w: 15, h: 10
                };
                setPlacedImages([...placedImages, newImg]);
                setSelectedId(newImg.id);
            };
            reader.readAsDataURL(file);
        }
    };

    const deleteImage = (id: string) => {
        setPlacedImages(placedImages.filter(img => img.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const handlePrint = () => {
        const content = previewRef.current;
        if (!content) return;

        const tableRows = previewData.map((p, index) => `
            <tr>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 15px;">${toArabicNumerals(index + (parseInt(filters.limit_from) || 1))}</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 15px;">${toArabicNumerals(p.police_number || '-')}</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 14px;">${p.rank || '-'}</td>
                <td style="border: 1px solid #000; padding: 12px 15px; text-align: right; font-weight: bold; font-size: 16px; word-break: break-word;">${p.name}</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 14px;">${p.sub_department || '-'}</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 15px;">${toArabicNumerals(p.age || '-')} سنة</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 13px;">${p.hire_date ? formatDateArabic(p.hire_date) : '-'}</td>
                <td style="border: 1px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 13px;">${p.status?.label || '-'}</td>
            </tr>
        `).join('');

        const imagesHtml = placedImages.map(img => `
            <img src="${img.src}" style="position: absolute; left: ${img.x}%; top: ${img.y}%; width: ${img.w}%; height: ${img.h}%; object-fit: contain; pointer-events: none;">
        `).join('');

        const iframe = document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc) return;

        doc.write(`
            <html dir="rtl">
            <head>
                <title>كشف أسماء الأفراد</title>
                <style>
                    @page { 
                        size: A4 landscape; 
                        margin-top: 12mm; 
                        margin-bottom: 15mm; 
                        margin-left: 0; 
                        margin-right: 0; 
                    }
                    @page:first { 
                        margin-top: 0; 
                    }
                    body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; width: 297mm; }
                    .page-container { width: 297mm; min-height: 210mm; position: relative; padding: 50mm 25mm 30mm; box-sizing: border-box; }
                    table { width: 100%; border-collapse: collapse; border: 2.5px solid #000; table-layout: fixed; }
                    th { border: 1.2px solid #000; background: #edf2f7 !important; padding: 14px 8px; font-weight: bold; font-size: 16px; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    td { border: 1.2px solid #000; padding: 12px 8px; text-align: center; font-weight: bold; font-size: 14px; word-wrap: break-word; color: #000; }
                    img { max-width: none !important; }
                </style>
            </head>
            <body>
                <div class="page-container">
                    <table dir="rtl">
                        <thead>
                            <tr>
                                <th style="width: 4%">م</th>
                                <th style="width: 10%">رقم الشرطة</th>
                                <th style="width: 12%">الدرجة</th>
                                <th style="width: 35%">الأسم</th>
                                <th style="width: 15%">الجهة</th>
                                <th style="width: 7%">العمر</th>
                                <th style="width: 10%">تاريخ التعيين</th>
                                <th style="width: 7%">الحالة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                    ${imagesHtml}
                </div>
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
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="max-w-[1400px] mx-auto">
                    {/* Toolbar */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6 flex items-center justify-between sticky top-6 z-50">
                        <div className="flex items-center gap-4">
                            <button onClick={() => window.history.back()} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <ArrowRight className="w-5 h-5" />
                            </button>
                            <h1 className="text-xl font-bold text-slate-800">معاينة كشف الأفراد</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors font-bold">
                                <Plus className="w-5 h-5" />
                                <span>إضافة صورة</span>
                                <input type="file" hidden accept="image/*" onChange={handleAddImage} />
                            </label>
                            <button onClick={handlePrint} className="flex items-center gap-2 bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-900 transition-colors font-bold shadow-lg shadow-slate-200">
                                <Printer className="w-5 h-5" />
                                <span>طباعة الكشف</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-6">
                        {/* Sidebar */}
                        <div className="w-80 flex-shrink-0">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 sticky top-32">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    <Upload className="w-5 h-5 text-blue-500" />
                                    تخصيص الصور
                                </h3>
                                
                                {placedImages.length === 0 ? (
                                    <div className="text-center py-8 px-4 border-2 border-dashed border-slate-200 rounded-xl">
                                        <p className="text-sm text-slate-500">لا توجد صور مضافة حالياً. يمكنك إضافة شعار أو ختم وتنظيمه في الصفحة.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {placedImages.map((img, i) => (
                                            <div key={img.id} onClick={(e) => { e.stopPropagation(); setSelectedId(img.id); }} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedId === img.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-white rounded border border-slate-200 p-1">
                                                        <img src={img.src} alt="" className="w-full h-full object-contain" />
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-700">صورة #{i+1}</span>
                                                </div>
                                                <button onClick={(e) => { e.stopPropagation(); deleteImage(img.id); }} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100">
                                    <h4 className="text-sm font-bold text-amber-800 mb-2">تعليمات التنسيق:</h4>
                                    <ul className="text-[12px] text-amber-700 space-y-1 list-disc list-inside text-right">
                                        <li>اضغط على الصورة لتعديلها</li>
                                        <li>اسحب الصورة لتغيير مكانها</li>
                                        <li>اسحب زوايا الصورة لتغيير حجمها</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Preview Area */}
                        <div className="flex-1 overflow-x-auto min-h-[1000px] flex justify-center bg-slate-200/50 rounded-2xl p-8" onClick={() => setSelectedId(null)}>
                            {isFetching ? (
                                <div className="flex flex-col items-center justify-center p-20">
                                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                                    <p className="text-slate-600 font-bold">جاري تجهيز بيانات الكشف...</p>
                                </div>
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    <div ref={previewRef} style={{ width: '297mm', minHeight: '210mm', backgroundColor: 'white', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '50mm 25mm 30mm', position: 'relative' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', border: '2.5px solid #000', tableLayout: 'fixed' }}>
                                            <thead>
                                                <tr>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '4%', color: '#000' }}>م</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '10%', color: '#000' }}>رقم الشرطة</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '12%', color: '#000' }}>الدرجة</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '35%', color: '#000' }}>الأسم</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '15%', color: '#000' }}>الجهة</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '7%', color: '#000' }}>العمر</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '10%', color: '#000' }}>تاريخ التعيين</th>
                                                    <th style={{ border: '1.2px solid #000', background: '#edf2f7', padding: '14px 8px', fontWeight: 'bold', fontSize: '17px', width: '7%', color: '#000' }}>الحالة</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {previewData.map((p, index) => (
                                                    <tr key={index}>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '15px', color: '#000' }}>{toArabicNumerals(index + (parseInt(filters.limit_from) || 1))}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '15px', color: '#000' }}>{toArabicNumerals(p.police_number || '-')}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{p.rank || '-'}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 15px', textAlign: 'right', fontWeight: 'bold', fontSize: '17px', color: '#000', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{p.sub_department || '-'}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '15px', color: '#000' }}>{toArabicNumerals(p.age || '-')} سنة</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{p.hire_date ? formatDateArabic(p.hire_date) : '-'}</td>
                                                        <td style={{ border: '1.1px solid #000', padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', fontSize: '14px', color: '#000' }}>{p.status?.label || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {placedImages.map(img => (
                                            <img key={img.id} src={img.src} alt="" style={{ position: 'absolute', left: `${img.x}%`, top: `${img.y}%`, width: `${img.w}%`, height: `${img.h}%`, objectFit: 'contain', pointerEvents: 'none' }} />
                                        ))}
                                    </div>
                                    {placedImages.map(img => {
                                        const isSelected = selectedId === img.id;
                                        const hStyle: React.CSSProperties = { position: 'absolute', width: 10, height: 10, backgroundColor: '#2563eb', border: '1px solid white', borderRadius: 2, zIndex: 10 };
                                        return (
                                            <div key={img.id} className="drag-handle-ui" style={{ position: 'absolute', left: `${img.x}%`, top: `${img.y}%`, width: `${img.w}%`, height: `${img.h}%`, border: isSelected ? '2px dashed #2563eb' : 'none', cursor: 'move', zIndex: 5 }} onMouseDown={e => startDrag(e, img.id, 'drag')} onClick={e => { e.stopPropagation(); setSelectedId(img.id); }}>
                                                {isSelected && (
                                                    <>
                                                        <div style={{ ...hStyle, top: -5, left: -5, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tl')} />
                                                        <div style={{ ...hStyle, top: -5, right: -5, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tr')} />
                                                        <div style={{ ...hStyle, bottom: -5, left: -5, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-bl')} />
                                                        <div style={{ ...hStyle, bottom: -5, right: -5, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-br')} />
                                                        <div style={{ position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)', backgroundColor: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 'bold', cursor: 'pointer' }} onClick={e => { e.stopPropagation(); deleteImage(img.id); }}>حذف</div>
                                                    </>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
