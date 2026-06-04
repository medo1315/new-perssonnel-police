import { toArabicNumerals } from '@/lib/utils';
import React, { useMemo, useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import statheader from '../../assets/statheader.png';
import statfoter from '../../assets/statfoter.png';
import { Printer, ArrowRight, Upload, Image as ImageIcon, Trash2, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Department } from '@/types';

interface Statistics {
    total: number;
    annual_leave: number;
    emergency_leave: number;
    sick_leave: number;
    special_leave: number;
    hajj_leave: number;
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
    tomorrow?: string;
    print_settings?: Department;
}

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
    mode: 'drag' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'resize-r' | 'resize-l' | 'resize-t' | 'resize-b';
    startMouseX: number;
    startMouseY: number;
    startImgX: number;
    startImgY: number;
    startImgW: number;
    startImgH: number;
}

export default function DistributionReport({ statistics, tomorrow, print_settings }: PageProps) {
    const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);
    const [placedImages, setPlacedImages] = React.useState<PlacedImage[]>([]);
    const [selectedId, setSelectedId] = React.useState<string | null>(null);

    const dragRef = useRef<DragState | null>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    // ── Drag & Resize logic with Percentage conversion ───────────────────────
    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            const d = dragRef.current;
            if (!d || !d.active || !previewRef.current) return;

            const rect = previewRef.current.getBoundingClientRect();
            const dx = ((e.clientX - d.startMouseX) / rect.width) * 100;
            const dy = ((e.clientY - d.startMouseY) / rect.height) * 100;

            setPlacedImages(prev => prev.map(img => {
                if (img.id !== d.id) return img;
                if (d.mode === 'drag') {
                    return { ...img, x: d.startImgX + dx, y: d.startImgY + dy };
                }
                if (d.mode === 'resize-br') {
                    return { ...img, w: Math.max(5, d.startImgW + dx), h: Math.max(2, d.startImgH + dy) };
                }
                if (d.mode === 'resize-bl') {
                    return { ...img, x: d.startImgX + dx, w: Math.max(5, d.startImgW - dx), h: Math.max(2, d.startImgH + dy) };
                }
                if (d.mode === 'resize-tr') {
                    return { ...img, y: d.startImgY + dy, w: Math.max(5, d.startImgW + dx), h: Math.max(2, d.startImgH - dy) };
                }
                if (d.mode === 'resize-tl') {
                    return { ...img, x: d.startImgX + dx, y: d.startImgY + dy, w: Math.max(5, d.startImgW - dx), h: Math.max(2, d.startImgH - dy) };
                }
                if (d.mode === 'resize-r') {
                    return { ...img, w: Math.max(5, d.startImgW + dx) };
                }
                if (d.mode === 'resize-b') {
                    return { ...img, h: Math.max(2, d.startImgH + dy) };
                }
                if (d.mode === 'resize-l') {
                    return { ...img, w: Math.max(5, d.startImgW - dx), x: d.startImgX + dx };
                }
                if (d.mode === 'resize-t') {
                    return { ...img, h: Math.max(2, d.startImgH - dy), y: d.startImgY + dy };
                }
                return img;
            }));
        };
        const onUp = () => { if (dragRef.current) dragRef.current.active = false; };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    }, []);

    const startDrag = (e: React.MouseEvent, id: string, mode: DragState['mode']) => {
        e.preventDefault();
        e.stopPropagation();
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

    // ── Upload (Initial Size in % relative to A4) ─────────────────────────────
    const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const newImg: PlacedImage = {
                id: Date.now().toString(),
                src: reader.result as string,
                x: 10, y: 10, w: 30, h: 15, // Default width 30% of page
            };
            setPlacedImages(prev => [...prev, newImg]);
            setSelectedId(newImg.id);
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const deleteImage = (id: string) => {
        setPlacedImages(prev => prev.filter(i => i.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    // ── Print (hidden iframe - no new window) ─────────────────────────────────
    const handlePrint = () => {
        const content = previewRef.current;
        if (!content) return;

        // Clone and remove drag handles UI
        const clone = content.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('.drag-handle-ui').forEach(el => el.remove());
        clone.style.boxShadow = 'none';
        clone.style.margin = '0';
        clone.style.borderRadius = '0';

        const styleSheets = Array.from(document.styleSheets)
            .map(sheet => {
                try { return Array.from(sheet.cssRules || []).map(r => r.cssText).join('\n'); }
                catch { return ''; }
            }).join('\n');

        const linkTags = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
            .map(l => l.outerHTML).join('\n');

        // Create hidden iframe
        const iframe = document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;';
        document.body.appendChild(iframe);

        const iframeDoc = iframe.contentWindow?.document;
        if (!iframeDoc) { document.body.removeChild(iframe); return; }

        iframeDoc.write(`
            <!DOCTYPE html>
            <html dir="rtl" lang="ar">
            <head>
                <meta charset="UTF-8" />
                <style>
                    @page { 
                        size: A4 portrait; 
                        margin: 0 !important; 
                    }
                    body { 
                        margin: 0 !important; 
                        padding: 0 !important; 
                        background: white !important;
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important;
                    }
                    * { 
                        box-sizing: border-box; 
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important;
                    }
                    img {
                        max-width: none !important;
                    }
                </style>
            </head>
            <body>
                <div style="width: 210mm; height: 297mm; position: relative; overflow: hidden; margin: 0 auto;">
                    ${clone.outerHTML}
                </div>
            </body>
            </html>
        `);
        iframeDoc.close();

        setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            setTimeout(() => document.body.removeChild(iframe), 1000);
        }, 600);
    };

    // ── Date ──────────────────────────────────────────────────────────────────
    const reportDate = useMemo(() => {
        if (tomorrow) {
            return new Date(tomorrow);
        }
        // Fallback to client tomorrow if not provided
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d;
    }, [tomorrow]);

    const dayName = useMemo(() => {
        const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        return days[reportDate.getDay()];
    }, [reportDate]);

    const formattedDate = useMemo(() => {
        const d = reportDate.getDate();
        const m = reportDate.getMonth() + 1;
        const y = reportDate.getFullYear();
        return `${toArabicNumerals(d)} / ${toArabicNumerals(m)} / ${toArabicNumerals(y)}`;
    }, [reportDate]);

    const totalMissions = statistics.internal_mission + statistics.external_mission + statistics.peacekeeping_mission + (statistics.daily_mission || 0);
    const totalSecondments = statistics.internal_secondment + statistics.external_secondment + statistics.foreign_secondment;
    const abroadCount = statistics.total - statistics.actual_present;
    const percentage = statistics.total > 0 ? Math.round((statistics.actual_present / statistics.total) * 100) : 0;

    // ── Print Content (all inline styles for iframe print fidelity) ──────────
    const renderPrintContent = () => {
        const borderOuter = '2px solid #000080';
        const borderInner = '1px solid #000';
        const cellBase: React.CSSProperties = { border: borderInner, padding: '8px', textAlign: 'center', fontWeight: 'bold', verticalAlign: 'middle', fontSize: 16, color: '#000' };
        // Table 1 Header without background to match image, or very light gray
        const thBase: React.CSSProperties = { ...cellBase, backgroundColor: '#ffffff', color: '#000' };
        const tdHighlight: React.CSSProperties = { ...cellBase, backgroundColor: '#ffffff', fontSize: 20, fontWeight: 900, color: '#000' };

        const displayVal = (val: number) => val === 0 ? '.' : toArabicNumerals(val);

        return (
            <div id="capture-area" style={{
                position: 'relative', backgroundColor: 'white', margin: '0',
                width: '210mm', height: '297mm',
                paddingTop: '20mm', paddingLeft: '15mm', paddingRight: '15mm', paddingBottom: '15mm',
                boxSizing: 'border-box', fontFamily: 'Arial, sans-serif', direction: 'rtl',
                overflow: 'hidden'
            }}>

                {/* Header */}
                <div style={{ width: '100%' }}>
                    {print_settings && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12mm', marginBottom: 12 }}>
                            <div style={{ textAlign: 'right', width: '33%' }}>
                                {print_settings.header_right_type === 'text' && (
                                    <span style={{ fontWeight: 'bold', fontSize: 16 }}>{print_settings.header_right_content}</span>
                                )}
                            </div>
                            <div style={{ textAlign: 'center', flex: 1 }}>
                                {print_settings.header_center_text && <p style={{ fontSize: 16, fontWeight: 'bold', color: '#000', margin: 0 }}>{print_settings.header_center_text}</p>}
                            </div>
                            <div style={{ textAlign: 'left', width: '33%', display: 'flex', justifyContent: 'flex-end' }}>
                                {print_settings.header_left_type === 'text' && (
                                    <span style={{ fontWeight: 'bold', fontSize: 16 }}>{print_settings.header_left_content}</span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Body padding */}
                <div style={{ padding: '0' }}>

                    {/* Title */}
                    <div
                        style={{ textAlign: 'center', margin: '10px 0 20px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}
                        onClick={() => setIsPreviewOpen(true)}
                    >
                        <h2 style={{ fontSize: 20, fontWeight: 'bold', margin: 0, color: '#000080', whiteSpace: 'nowrap' }}>
                            أولاً يومية تشغيل أفراد قوة {print_settings?.name || "الإدارة العامة لتدريب قوات الأمن"} يوم {dayName} الموافق {formattedDate}م
                        </h2>
                    </div>

                    {/* Table 1 */}
                    <div style={{ width: '100%', marginBottom: 30 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: borderOuter, tableLayout: 'fixed' }}>
                            <thead>
                                <tr>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>بيان<br />القوة</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 15 }}>اجازات<br />د ، ط</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>مرضى</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>راحات</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>غياب</th>
                                    <th style={{ ...thBase, width: '9%', fontSize: 16 }}>مستشفى</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>ايقاف</th>
                                    <th style={{ ...thBase, width: '9%', fontSize: 16 }}>مأمورية</th>
                                    <th style={{ ...thBase, width: '9%', fontSize: 16 }}>انتداب</th>
                                    <th style={{ ...thBase, width: '7%', fontSize: 16 }}>فرق</th>
                                    <th style={{ ...thBase, width: '8%', fontSize: 16 }}>الخارج</th>
                                    <th style={{ ...thBase, width: '10%', fontSize: 16 }}>الموجود<br />الفعلي</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style={{ height: 60 }}>
                                    <td style={{ ...tdHighlight }}>{displayVal(statistics.total)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.annual_leave + statistics.emergency_leave + statistics.special_leave + statistics.hajj_leave)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.sick_leave)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.rest)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.absent)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.hospital)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.suspension)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(totalMissions)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(totalSecondments)}</td>
                                    <td style={{ ...cellBase }}>{displayVal(statistics.teams)}</td>
                                    <td style={{ ...tdHighlight }}>{displayVal(abroadCount)}</td>
                                    <td style={{ ...tdHighlight }}>{displayVal(statistics.actual_present)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    {/* Table 2 title */}
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 15, marginTop: 15 }}>
                        <h3 style={{ fontSize: 24, fontWeight: 'bold', margin: 0, color: '#000', textAlign: 'center' }}>قوة الأفراد</h3>
                    </div>

                    {/* Table 2 */}
                    <div style={{ width: '100%', marginBottom: 60 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: borderOuter, tableLayout: 'fixed' }}>
                            <thead>
                                <tr>
                                    <th style={{ ...thBase, padding: 12, width: '25%', fontSize: 18 }}>أصل القوة</th>
                                    <th style={{ ...thBase, padding: 12, width: '25%', fontSize: 18 }}>الحضور</th>
                                    <th style={{ ...thBase, padding: 12, width: '25%', fontSize: 18 }}>الخوارج</th>
                                    <th style={{ ...thBase, padding: 12, width: '25%', fontSize: 18 }}>النسبة المئوية</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style={{ height: 65 }}>
                                    <td style={{ ...tdHighlight, fontSize: 24 }}>{displayVal(statistics.total)}</td>
                                    <td style={{ ...tdHighlight, fontSize: 24 }}>{displayVal(statistics.actual_present)}</td>
                                    <td style={{ ...tdHighlight, fontSize: 24 }}>{displayVal(abroadCount)}</td>
                                    <td style={{ ...tdHighlight, fontSize: 24 }}>%{toArabicNumerals(percentage)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer */}


                {/* Placed images (absolutely positioned) */}
                {placedImages.map(img => (
                    <img key={img.id} src={img.src} alt="" style={{
                        position: 'absolute',
                        left: `${img.x}%`,
                        top: `${img.y}%`,
                        width: `${img.w}%`,
                        height: `${img.h}%`,
                        objectFit: 'fill', userSelect: 'none', pointerEvents: 'none',
                        maxWidth: 'none', // Override tailwind preflight
                    }} />
                ))}
            </div>
        );
    };

    // ── Drag Handle Overlay (outside previewRef → not printed) ────────────────
    const renderDragHandles = () => (
        <>
            {placedImages.map(img => {
                const isSelected = selectedId === img.id;
                const handleStyle: React.CSSProperties = {
                    position: 'absolute',
                    width: 12, height: 12,
                    backgroundColor: '#2563eb',
                    borderRadius: 2,
                    border: '2px solid white',
                    cursor: 'nwse-resize',
                    zIndex: 10,
                };
                return (
                    <div
                        key={img.id}
                        className="drag-handle-ui"
                        style={{
                            position: 'absolute',
                            left: `${img.x}%`,
                            top: `${img.y}%`,
                            width: `${img.w}%`,
                            height: `${img.h}%`,
                            border: isSelected ? '2px dashed #2563eb' : '2px dashed #94a3b8',
                            cursor: 'move',
                            boxSizing: 'border-box',
                            zIndex: 5,
                        }}
                        onMouseDown={(e) => startDrag(e, img.id, 'drag')}
                        onClick={(e) => { e.stopPropagation(); setSelectedId(img.id); }}
                    >
                        {isSelected && (
                            <>
                                {/* Corner handles */}
                                <div style={{ ...handleStyle, top: -6, right: -6, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tl')} />
                                <div style={{ ...handleStyle, top: -6, left: -6, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-tr')} />
                                <div style={{ ...handleStyle, bottom: -6, right: -6, cursor: 'nesw-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-bl')} />
                                <div style={{ ...handleStyle, bottom: -6, left: -6, cursor: 'nwse-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-br')} />
                                <div style={{ ...handleStyle, top: '50%', left: -6, marginTop: -6, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-r')} />
                                <div style={{ ...handleStyle, top: '50%', right: -6, marginTop: -6, cursor: 'ew-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-l')} />
                                <div style={{ ...handleStyle, right: '50%', top: -6, marginRight: -6, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-t')} />
                                <div style={{ ...handleStyle, right: '50%', bottom: -6, marginRight: -6, cursor: 'ns-resize' }} onMouseDown={e => startDrag(e, img.id, 'resize-b')} />
                                {/* Delete button */}
                                <div
                                    style={{
                                        position: 'absolute', top: -14, left: '50%',
                                        transform: 'translateX(-50%)',
                                        backgroundColor: '#ef4444', color: 'white',
                                        borderRadius: 6, padding: '1px 6px',
                                        fontSize: 10, fontWeight: 'bold',
                                        cursor: 'pointer', whiteSpace: 'nowrap',
                                        zIndex: 20,
                                    }}
                                    onMouseDown={e => e.stopPropagation()}
                                    onClick={e => { e.stopPropagation(); deleteImage(img.id); }}
                                >
                                    ✕ حذف
                                </div>
                            </>
                        )}
                    </div>
                );
            })}
        </>
    );

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title="بيان يومية التشغيل" />

            {/* Navigation */}
            <div className="no-print flex justify-between items-center max-w-[210mm] mx-auto mb-8 bg-white p-4 rounded-2xl shadow-md border border-slate-200">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-slate-100 rounded-lg transition-colors" onClick={() => window.history.back()} title="العودة">
                        <ArrowRight className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-red-50 rounded-lg transition-colors text-red-600" onClick={() => window.close()} title="إغلاق">
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                <div className="flex-1 text-center">
                    <h1 className="text-lg font-black text-slate-800">بيان يومية التشغيل</h1>
                </div>
                <Button
                    onClick={() => setIsPreviewOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-2 font-bold px-8 shadow-lg transform transition-all hover:scale-105"
                >
                    <Printer className="w-5 h-5" />
                    <span>معاينة للطباعة</span>
                </Button>
            </div>

            {/* ── Full Screen Preview Dialog ── */}
            {isPreviewOpen && (
                <div
                    dir="rtl"
                    style={{
                        position: 'fixed', inset: 0, zIndex: 9999,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '12px',
                    }}
                    onClick={e => { if (e.target === e.currentTarget) setIsPreviewOpen(false); }}
                >
                    <div style={{
                        width: '100%', height: '100%', backgroundColor: 'white',
                        borderRadius: '16px', overflow: 'hidden',
                        display: 'flex', flexDirection: 'column',
                        boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
                    }}>

                        {/* Top Bar */}
                        <div style={{
                            padding: '12px 20px', borderBottom: '1px solid #e2e8f0',
                            backgroundColor: 'white', display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between', flexShrink: 0,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ padding: '8px', backgroundColor: '#eff6ff', borderRadius: '10px', color: '#2563eb' }}>
                                    <Printer size={20} />
                                </div>
                                <span style={{ fontSize: '18px', fontWeight: '900' }}>معاينة يومية التشغيل</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 gap-2 px-8 font-black">
                                    <Printer className="w-5 h-5" />
                                    تأكيد الطباعة
                                </Button>
                                <button
                                    onClick={() => setIsPreviewOpen(false)}
                                    style={{
                                        width: 32, height: 32, borderRadius: 8,
                                        border: '1px solid #e2e8f0', background: 'white',
                                        cursor: 'pointer', fontSize: 18, color: '#64748b',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}
                                >✕</button>
                            </div>
                        </div>

                        {/* Body */}
                        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>

                            {/* ── Control Panel ── */}
                            <div style={{
                                width: '240px', flexShrink: 0,
                                borderLeft: '1px solid #e2e8f0',
                                backgroundColor: 'white', overflowY: 'auto',
                                padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px',
                            }}>
                                <div style={{ fontWeight: '900', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Upload size={14} color="#2563eb" /> إضافة صور على الصفحة
                                </div>

                                {/* Upload button */}
                                <label style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                    padding: '10px', borderRadius: 10,
                                    backgroundColor: '#eff6ff', border: '2px dashed #93c5fd',
                                    cursor: 'pointer', fontWeight: 'bold', fontSize: 13, color: '#2563eb',
                                }}>
                                    <Plus size={16} />
                                    رفع صورة جديدة
                                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAddImage} />
                                </label>

                                {/* Instructions */}
                                <div style={{ padding: '10px', borderRadius: 10, backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: 11, color: '#166534', lineHeight: 1.7, fontWeight: 'bold' }}>
                                    <div style={{ fontWeight: 900, marginBottom: 4 }}>📌 تعليمات:</div>
                                    <div>• اسحب الصورة لأي مكان</div>
                                    <div>• اسحب الزوايا لتغيير الحجم</div>
                                    <div>• اضغط "✕ حذف" لإزالتها</div>
                                    <div>• الطباعة تعكس ما تراه</div>
                                </div>

                                {/* List of placed images */}
                                {placedImages.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <div style={{ fontWeight: 800, fontSize: 12, color: '#475569' }}>الصور المضافة ({placedImages.length})</div>
                                        {placedImages.map((img, idx) => (
                                            <div key={img.id} style={{
                                                display: 'flex', alignItems: 'center', gap: 8,
                                                padding: '8px', borderRadius: 8,
                                                backgroundColor: selectedId === img.id ? '#eff6ff' : '#f8fafc',
                                                border: selectedId === img.id ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                                                cursor: 'pointer',
                                            }}
                                                onClick={() => setSelectedId(img.id)}
                                            >
                                                <img src={img.src} style={{ width: 40, height: 28, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                                                <span style={{ flex: 1, fontSize: 11, fontWeight: 'bold', color: '#334155' }}>صورة {idx + 1}</span>
                                                <button
                                                    onClick={e => { e.stopPropagation(); deleteImage(img.id); }}
                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 2 }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => { setPlacedImages([]); setSelectedId(null); }}
                                            style={{
                                                padding: '6px', borderRadius: 8,
                                                backgroundColor: '#fef2f2', border: '1px solid #fecaca',
                                                color: '#dc2626', fontWeight: 'bold', fontSize: 11,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            مسح جميع الصور
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* ── Preview Area ── */}
                            <div
                                style={{
                                    flex: 1, overflowY: 'auto',
                                    backgroundColor: '#e2e8f0',
                                    display: 'flex', justifyContent: 'center',
                                    alignItems: 'flex-start', padding: '24px',
                                }}
                                onClick={() => setSelectedId(null)}
                            >
                                {/* Wrapper: previewRef (printable) + drag handles overlay */}
                                <div style={{ position: 'relative', flexShrink: 0, marginBottom: 24 }}>

                                    {/* A4 page - this is what gets printed */}
                                    <div
                                        ref={previewRef}
                                        style={{
                                            width: '210mm', minHeight: '297mm',
                                            backgroundColor: 'white',
                                            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                                            position: 'relative',
                                        }}
                                    >
                                        {renderPrintContent()}
                                    </div>

                                    {/* Drag handles - overlaid, NOT inside previewRef */}
                                    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                                        <div style={{ position: 'relative', width: '100%', height: '100%', pointerEvents: 'none' }}>
                                            <div style={{ pointerEvents: 'all' }}>
                                                {renderDragHandles()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="printable-wrapper mx-auto relative flex justify-center items-center">
                {renderPrintContent()}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { size: A4 portrait; margin: 0 !important; }
                    body { background-color: white !important; margin: 0 !important; padding: 0 !important; }
                    .no-print { display: none !important; }
                    .drag-handle-ui { display: none !important; }
                    .printable-wrapper { width: 210mm !important; min-height: 297mm !important; margin: 0 auto !important; padding: 0 !important; box-shadow: none !important; }
                    .printable-content { width: 210mm !important; min-height: 297mm !important; box-sizing: border-box !important; }
                    th { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
            ` }} />
        </div>
    );
}
