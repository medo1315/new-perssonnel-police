import { toArabicNumerals, normalizeArabic } from '@/lib/utils';
import React, { useMemo, useRef } from 'react';
import { Head } from '@inertiajs/react';
import './PrintStyles.css';
import logoP from '../../../assets/logoP.png';
import Picture2 from '../../../assets/Picture2.jpg';
import { Loader2 } from 'lucide-react';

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
    id: number;
    name: string;
    category: string;
    description?: string;
    fields: Field[];
    entries: Entry[];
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
}

export default function LedgersReport({ person, ledgers }: PageProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const todayDate = useMemo(
        () => new Date().toLocaleDateString('ar-EG-u-nu-arab', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }),
        [],
    );

    const [isGenerating, setIsGenerating] = React.useState(false);

    // Cache for textToImage to avoid repeated canvas operations
    const textImageCache = useRef<Record<string, Uint8Array>>({});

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

    const handleExportPdf = async () => {
        setIsGenerating(true);
        try {
            const { PDFDocument, rgb } = await import('pdf-lib');
            const finalPdf = await PDFDocument.create();

            // Load Logos
            let logoImg: any;
            let pict2Img: any;
            try {
                const logoBytes = await fetch(logoP).then(res => res.arrayBuffer());
                logoImg = await finalPdf.embedPng(logoBytes);
                const pict2Bytes = await fetch(Picture2).then(res => res.arrayBuffer());
                pict2Img = await finalPdf.embedJpg(pict2Bytes);
            } catch (e) { console.error('Logo error', e); }

            const addNewPage = () => {
                const page = finalPdf.addPage([595.28, 841.89]);
                const { width, height } = page.getSize();

                // Watermark removed


                // Draw Header Logos
                if (pict2Img) {
                    const p2dims = pict2Img.scale(0.3);
                    page.drawImage(pict2Img, {
                        x: width - 50 - p2dims.width,
                        y: height - 120,
                        width: p2dims.width,
                        height: p2dims.height,
                    });
                }
                if (logoImg) {
                    const ldims = logoImg.scale(0.25);
                    page.drawImage(logoImg, {
                        x: 50,
                        y: height - 120,
                        width: ldims.width,
                        height: ldims.height,
                    });
                }

                // Header Line
                page.drawLine({
                    start: { x: 50, y: height - 130 },
                    end: { x: width - 50, y: height - 130 },
                    thickness: 2,
                    color: rgb(0, 0, 0),
                });

                return page;
            };

            let currentPage = addNewPage();
            let { width, height } = currentPage.getSize();
            let currentY = height - 170;

            // --- 1. Main Title ---
            const titleBytes = await textToImage('سجل الدفاتر', 36, '900');
            const titleImg = await finalPdf.embedPng(titleBytes);
            const titleDims = titleImg.scale(0.7);
            currentPage.drawImage(titleImg, {
                x: (width - titleDims.width) / 2,
                y: currentY,
                width: titleDims.width,
                height: titleDims.height,
            });
            currentY -= 60;

            // --- 2. Personnel Info Box ---
            // Draw Box
            currentPage.drawRectangle({
                x: 50,
                y: currentY - 100,
                width: width - 100,
                height: 120,
                borderColor: rgb(0, 0, 0),
                borderWidth: 1.5,
                color: rgb(0.98, 0.98, 0.98),
            });

            // Draw Info Text
            const drawInfoRow = async (label1: string, val1: string, label2: string, val2: string, yPos: number) => {
                // Right side
                const rText = `${label1} : ${val1}`;
                const rBytes = await textToImage(rText, 18, 'bold');
                const rImg = await finalPdf.embedPng(rBytes);
                const rDims = rImg.scale(0.7);
                currentPage.drawImage(rImg, {
                    x: width - 100 - rDims.width,
                    y: yPos,
                    width: rDims.width,
                    height: rDims.height,
                });

                // Left side
                const lText = `${label2} : ${val2}`;
                const lBytes = await textToImage(lText, 18, 'bold');
                const lImg = await finalPdf.embedPng(lBytes);
                const lDims = lImg.scale(0.7);
                currentPage.drawImage(lImg, {
                    x: 100,
                    y: yPos,
                    width: lDims.width,
                    height: lDims.height,
                });
            };

            await drawInfoRow('الاســـــم', person.name, 'رقم الشرطة', toArabicNumerals(person.police_number), currentY + 5);
            await drawInfoRow('الدرجــــة', person.rank || '-', 'جهة العمل', person.sub_department || '-', currentY - 35);

            currentY -= 150;

            // --- 3. Ledgers Tables ---
            for (const ledger of ledgers) {
                const filteredFields = ledger.fields.filter(field => {
                    const label = field.label.trim();
                    const normalizedLabel = normalizeArabic(label);

                    // Exact match for Serial Number "م"
                    if (normalizedLabel === 'م' || label === 'م' || label === 'م.') return false;

                    // Keywords that should be avoided because they are already in the header
                    // We use normalizeArabic to handle variations like الدرجة/الدرجه
                    const forbiddenKeywords = ["الاسم", "جهة العمل", "رقم الشرطة", "الدرجة", "رقم القيد", "الدرجات"];

                    return !forbiddenKeywords.some(key => {
                        const normalizedKey = normalizeArabic(key);
                        return normalizedLabel.includes(normalizedKey);
                    });
                });

                if (currentY < 150) { currentPage = addNewPage(); currentY = height - 170; }

                // Ledger Title Bar
                currentPage.drawRectangle({
                    x: 50,
                    y: currentY,
                    width: width - 100,
                    height: 40,
                    color: rgb(0.95, 0.96, 0.97),
                    borderColor: rgb(0, 0, 0),
                    borderWidth: 1,
                });

                const lTitleBytes = await textToImage(ledger.name, 22, '900');
                const lTitleImg = await finalPdf.embedPng(lTitleBytes);
                const lTitleDims = lTitleImg.scale(0.7);
                currentPage.drawImage(lTitleImg, {
                    x: (width - lTitleDims.width) / 2,
                    y: currentY + 5,
                    width: lTitleDims.width,
                    height: lTitleDims.height,
                });
                currentY -= 50;

                // Table Logic
                const colWidth = (width - 100) / filteredFields.length;

                // Header
                currentPage.drawRectangle({
                    x: 50,
                    y: currentY,
                    width: width - 100,
                    height: 30,
                    color: rgb(0.9, 0.9, 0.9),
                    borderColor: rgb(0, 0, 0),
                    borderWidth: 1,
                });

                for (let i = 0; i < filteredFields.length; i++) {
                    const field = filteredFields[i];
                    const hTextBytes = await textToImage(field.label, 14, 'bold');
                    const hTextImg = await finalPdf.embedPng(hTextBytes);
                    const hTextDims = hTextImg.scale(0.7);

                    // RTL columns: first field is on the far right
                    const xPos = width - 50 - (i + 1) * colWidth;

                    currentPage.drawImage(hTextImg, {
                        x: xPos + (colWidth - hTextDims.width) / 2,
                        y: currentY + 5,
                        width: hTextDims.width,
                        height: hTextDims.height,
                    });

                    // Vert line
                    if (i < filteredFields.length - 1) {
                        currentPage.drawLine({
                            start: { x: xPos, y: currentY },
                            end: { x: xPos, y: currentY + 30 },
                            thickness: 1, color: rgb(0, 0, 0)
                        });
                    }
                }
                currentY -= 30;

                // Rows
                for (const entry of ledger.entries) {
                    if (currentY < 80) { currentPage = addNewPage(); currentY = height - 170; }

                    currentPage.drawRectangle({
                        x: 50, y: currentY, width: width - 100, height: 25,
                        borderColor: rgb(0, 0, 0), borderWidth: 1
                    });

                    for (let i = 0; i < filteredFields.length; i++) {
                        const field = filteredFields[i];
                        let val = entry.values[field.key];

                        // Format date if type is date or looks like an ISO date string
                        const isDateString = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val);
                        if ((field.type === 'date' || isDateString) && val) {
                            try {
                                const date = new Date(val);
                                if (!isNaN(date.getTime())) {
                                    const day = date.getDate().toString().padStart(2, '0');
                                    const month = (date.getMonth() + 1).toString().padStart(2, '0');
                                    const year = date.getFullYear();
                                    val = `${day}-${month}-${year}`;
                                }
                            } catch (e) { }
                        }

                        const displayVal = toArabicNumerals(val) || '-';
                        const vTextBytes = await textToImage(displayVal, 14, 'normal');
                        const vTextImg = await finalPdf.embedPng(vTextBytes);
                        const vTextDims = vTextImg.scale(0.7);

                        const xPos = width - 50 - (i + 1) * colWidth;
                        currentPage.drawImage(vTextImg, {
                            x: xPos + (colWidth - vTextDims.width) / 2,
                            y: currentY + 5,
                            width: vTextDims.width,
                            height: vTextDims.height,
                        });

                        if (i < filteredFields.length - 1) {
                            currentPage.drawLine({
                                start: { x: xPos, y: currentY },
                                end: { x: xPos, y: currentY + 25 },
                                thickness: 1, color: rgb(0, 0, 0)
                            });
                        }
                    }
                    currentY -= 25;
                }
                currentY -= 40; // Space between ledgers
            }

            // --- 4. Footer ---
            if (currentY < 150) { currentPage = addNewPage(); currentY = height - 170; }

            // Date line
            const dateStr = `تحريراً في : ${toArabicNumerals(todayDate)}`;
            const dateBytes = await textToImage(dateStr, 18, 'bold');
            const dateImg = await finalPdf.embedPng(dateBytes);
            const dateDims = dateImg.scale(0.7);
            currentPage.drawImage(dateImg, {
                x: width - 50 - dateDims.width,
                y: currentY,
                width: dateDims.width,
                height: dateDims.height,
            });
            currentY -= 60;

            // Signatures
            const drawSig = async (title: string, name: string, xPos: number) => {
                const nBytes = await textToImage(name, 18, '900');
                const nImg = await finalPdf.embedPng(nBytes);
                const nDims = nImg.scale(0.7);
                currentPage.drawImage(nImg, {
                    x: xPos - (nDims.width / 2),
                    y: currentY,
                    width: nDims.width,
                    height: nDims.height,
                });

                const tBytes = await textToImage(title, 18, 'normal');
                const tImg = await finalPdf.embedPng(tBytes);
                const tDims = tImg.scale(0.7);
                currentPage.drawImage(tImg, {
                    x: xPos - (tDims.width / 2),
                    y: currentY - 30,
                    width: tDims.width,
                    height: tDims.height,
                });
            };

            await drawSig('رئيس قسم شئون الأفراد', 'عقيد / أحمد ابراهيم', width * 0.75);
            await drawSig('مدير إدارة الشئون الإدارية', 'عميد / محمد ممدوح الكفراوي', width * 0.25);

            const pdfBytes = await finalPdf.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `سجل_دفاتر_${person.name}.pdf`;
            link.click();

        } catch (error) {
            console.error('PDF Error:', error);
            alert('حدث خطأ أثناء إنشاء ملف PDF.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title={`سجل - ${person.name}`} />

            {/* Print & PDF Buttons */}
            <div className="no-print flex justify-center gap-6 mb-10">
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256"><path d="M240,72H216V40a16,16,0,0,0-16-16H56A16,16,0,0,0,40,40V72H16a16,16,0,0,0-16,16v88a16,16,0,0,0,16,16H40v40a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V192h24a16,16,0,0,0,16-16V88A16,16,0,0,0,240,72ZM56,40H200V72H56ZM200,232H56V176H200v56Zm40-56H216V168a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8v8H16V88H240v88Z"></path></svg>
                    <span>بدء الطباعة المباشرة</span>
                </button>

                <button
                    onClick={() => window.close()}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>إغلاق النافذة</span>
                </button>
            </div>

            {/* The Actual Report Area - Styled to look like a real A4 paper */}
            <div className={`printable-wrapper active-report mx-auto shadow-2xl bg-white my-10 ${isGenerating ? 'is-generating' : ''}`}
                style={{ width: '210mm', minHeight: '297mm', position: 'relative' }}>

                {/* Watermark removed */}


                <div ref={contentRef} className="report-content"
                    style={{
                        padding: '5mm 15mm 15mm 15mm',
                        boxSizing: 'border-box',
                        width: '210mm',
                        minHeight: '297mm',
                        backgroundColor: '#ffffff'
                    }}>

                    {/* Header */}
                    <div className="report-header flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                        <div className="text-right w-1/4">
                            <img src={Picture2} alt="right logo" className="h-28 w-auto object-contain print-logo-sharp" />
                        </div>
                        <div className="text-center flex-1">
                            {/* Title and Name removed as requested */}
                        </div>
                        <div className="text-left w-1/4 flex justify-end">
                            <img src={logoP} alt="left logo" className="h-28 w-28 object-contain print-logo-sharp" />
                        </div>
                    </div>

                    {/* Report Title */}
                    <div className="flex justify-center mb-6 w-full">
                        <h1 className="text-3xl font-black m-0">سجل الدفاتر</h1>
                    </div>

                    {/* Personnel Info Section */}
                    <div className="mb-8 text-black border-2 border-black p-4 rounded-lg bg-gray-50/50">
                        <div className="grid grid-cols-2 gap-y-3">
                            <div className="flex gap-2">
                                <span className="font-black text-lg">الاســــــــم:</span>
                                <span className="text-lg font-bold">{person.name}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-black text-lg">رقم الشرطة :</span>
                                <span className="text-lg font-bold">{toArabicNumerals(person.police_number)}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-black text-lg">الدرجــــــة :</span>
                                <span className="text-lg font-bold">{person.rank || '-'}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-black text-lg">جهة العمل :</span>
                                <span className="text-lg font-bold">{person.sub_department || '-'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Ledgers Sections */}
                    <div className="space-y-12">
                        {ledgers.length > 0 ? (
                            ledgers.map((ledger) => {
                                // Filter out columns that are already shown in the Personnel Info section
                                // also filter out index/serial "م" or "رقم القيد" if they appear
                                const filteredFields = ledger.fields.filter(field => {
                                    const label = field.label.trim();
                                    const normalizedLabel = normalizeArabic(label);

                                    // Exact match for Serial Number "م"
                                    if (normalizedLabel === 'م' || label === 'م' || label === 'م.') return false;

                                    // Keywords that should be avoided because they are already in the header
                                    const forbiddenKeywords = ["الاسم", "جهة العمل", "رقم الشرطة", "الدرجة", "رقم القيد", "الدرجات"];

                                    return !forbiddenKeywords.some(key => {
                                        const normalizedKey = normalizeArabic(key);
                                        return normalizedLabel.includes(normalizedKey);
                                    });
                                });

                                return (
                                    <div key={ledger.id} className="ledger-entry-item break-inside-avoid">
                                        <div className="flex justify-center items-center mb-4 border-b-2 border-black bg-gray-50/50 py-2">
                                            <h4 className="text-xl font-black m-0 text-center">
                                                {ledger.name}
                                            </h4>
                                        </div>

                                        <div className="w-full">
                                            <table className="master-print-table">
                                                <thead>
                                                    <tr>
                                                        {filteredFields.map((field) => (
                                                            <th key={field.key} className="bg-gray-100 text-black font-black">
                                                                {field.label}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {ledger.entries.map((entry, idx) => (
                                                        <tr key={entry.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                            {filteredFields.map((field) => {
                                                                let val = entry.values[field.key];
                                                                // Format date if type is date or looks like an ISO date string
                                                                const isDateString = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val);
                                                                if ((field.type === 'date' || isDateString) && val) {
                                                                    try {
                                                                        const date = new Date(val);
                                                                        if (!isNaN(date.getTime())) {
                                                                            const day = date.getDate().toString().padStart(2, '0');
                                                                            const month = (date.getMonth() + 1).toString().padStart(2, '0');
                                                                            const year = date.getFullYear();
                                                                            val = `${day}-${month}-${year}`;
                                                                        }
                                                                    } catch (e) { }
                                                                }
                                                                return (
                                                                    <td key={field.key} className="text-black font-bold">
                                                                        {toArabicNumerals(val) || '-'}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="flex items-center justify-center text-center py-32 border-4 border-dashed border-gray-100 rounded-3xl">
                                <p className="text-gray-300 font-black text-2xl tracking-widest">لا توجد بيانات قيد مسجلة حالياً</p>
                            </div>
                        )}
                    </div>

                    {/* Footer Authority Section */}
                    <div className="report-footer mt-12 pt-10 border-t-4 border-black text-black break-inside-avoid page-break-inside-avoid">
                        <div className="text-right  text-base mb-8">
                            <p> تحريراً في : {toArabicNumerals(todayDate)}</p>
                        </div>
                        <div className="flex justify-between items-start">
                            <div className="text-center font-bold">
                                <p className="text-base font-black mb-2">عقيد / أحمد ابراهيم</p>
                                <p className="text-lg font-medium">رئيس قسم شئون الأفراد</p>
                            </div>
                            <div className="text-center font-bold">
                                <p className="text-base font-black mb-2">عميد / محمد ممدوح الكفراوي</p>
                                <p className="text-lg font-medium">مدير إدارة الشئون الإدارية</p>
                            </div>
                        </div>
                    </div>

                    {/* Page Number Placeholder for Printing */}
                    <div className="page-footer-number"></div>
                </div>
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                /* Global CSS Variables Fix for Print */
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0;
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
                        width: 210mm !important;
                        height: auto !important;
                        min-height: 297mm !important;
                        overflow: visible !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    /* Reset Tailwind Modern Colors for Browser Compatibility - FORCE EXACT HEX */
                    .bg-gray-100, .master-print-table th { 
                        background-color: #e5e7eb !important; 
                        box-shadow: inset 0 0 0 1000px #e5e7eb !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .bg-gray-50, .master-print-table tr.bg-gray-50 { 
                        background-color: #f3f4f6 !important; 
                        box-shadow: inset 0 0 0 1000px #f3f4f6 !important;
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
                        page-break-inside: avoid !important;
                    }
                }

                .master-print-table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 2px solid #000;
                    background-color: #fff;
                    table-layout: auto;
                }

                .master-print-table th, .master-print-table td {
                    border: 1px solid #000;
                    padding: 10px 8px;
                    font-size: 14px;
                    text-align: center !important;
                    vertical-align: middle;
                    word-break: break-word;
                    line-height: 1.4;
                    color: #000 !important;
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
