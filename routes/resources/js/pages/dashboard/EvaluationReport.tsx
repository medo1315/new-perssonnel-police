import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import React, { useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import logoP from '../../assets/logoP.png';
import Picture2 from '../../assets/Picture2.jpg';
import './persons/PrintStyles.css'; // Reuse existing print styles
import { Loader2, ArrowRight } from 'lucide-react';

interface Personnel {
    id: number;
    name: string;
    police_number: string;
    rank?: string;
    department?: string;
    sub_department?: string;
    birth_date?: string;
    hire_date?: string;
    decision?: string;
    actual_years_of_service?: string;
    years_of_service_30_6?: string;
    [key: string]: any; // For eval_YYYY columns
}

interface PageProps {
    personnel: Personnel[];
    lastThreeYears: number[];
}

export default function EvaluationReport({ personnel, lastThreeYears }: PageProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const textImageCache = useRef<Record<string, Uint8Array>>({});

    const todayDate = useMemo(
        () => new Date().toLocaleDateString('ar-EG-u-nu-arab', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }),
        [],
    );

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
        const height = fontSize * 2.2;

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
            } catch (e) {
                console.error('Logo error', e);
            }

            const addNewPage = (withHeader = false) => {
                const page = finalPdf.addPage([841.89, 595.28]); // A4 Landscape
                const { width, height } = page.getSize();

                // Header logos only on specific request (first page)
                if (withHeader) {
                    if (pict2Img) {
                        const maxHeight = 80;
                        const scale = maxHeight / pict2Img.height;
                        const p2dims = { width: pict2Img.width * scale, height: maxHeight };
                        page.drawImage(pict2Img, {
                            x: width - 50 - p2dims.width,
                            y: height - 10 - p2dims.height,
                            width: p2dims.width,
                            height: p2dims.height,
                        });
                    }
                    if (logoImg) {
                        const maxHeight = 80;
                        const scale = maxHeight / logoImg.height;
                        const ldims = { width: logoImg.width * scale, height: maxHeight };
                        page.drawImage(logoImg, {
                            x: 50,
                            y: height - 10 - ldims.height,
                            width: ldims.width,
                            height: ldims.height,
                        });
                    }
                }

                return page;
            };

            // Filter out empty personnel
            const validPersonnel = personnel.filter(p => p.name && p.name.trim() !== '');

            let currentPage = addNewPage(true);
            let { width, height } = currentPage.getSize();
            let currentY = height - 145; // Moved down from 120 to avoid sticking to logos

            // Draw Title on First Page
            const currentYearTitle = new Date().getFullYear();
            const titleText = `قائمة الأفراد المستحقين للتقييم السنوي لعام ${toArabicNumerals(currentYearTitle)}`;
            const titleBytes = await textToImage(titleText, 28, '900');
            const titleImg = await finalPdf.embedPng(titleBytes);
            const titleDims = titleImg.scale(0.7);
            currentPage.drawImage(titleImg, {
                x: (width - titleDims.width) / 2,
                y: currentY,
                width: titleDims.width,
                height: titleDims.height,
            });
            currentY -= 50;

            // Table Columns
            const cols = [
                { label: 'م', width: 25 },
                { label: 'الاسم', width: 110 },
                { label: 'الدرجة', width: 60 },
                { label: 'رقم الشرطة', width: 60 },
                { label: 'الجهة', width: 85 },
                { label: 'التعيين', width: 60 },
                { label: 'المدة الفعلية', width: 90 },
                { label: 'المدة حتى ٣٠-٦', width: 90 },
                ...lastThreeYears.map(year => ({ label: String(toArabicNumerals(year)), width: 30 })),
                { label: 'القرار', width: 60 },
                { label: 'ملاحظات', width: 60 }
            ];

            const totalTableWidth = cols.reduce((sum, col) => sum + col.width, 0);
            const startX = (width - totalTableWidth) / 2;

            const drawTableHeader = async (page: any, y: number) => {
                const headerHeight = 32;
                page.drawRectangle({
                    x: startX, y: y, width: totalTableWidth, height: headerHeight,
                    color: rgb(0.95, 0.95, 0.95), borderColor: rgb(0, 0, 0), borderWidth: 1
                });

                let colX = width - startX;
                for (const col of cols) {
                    colX -= col.width;
                    const hBytes = await textToImage(col.label, 14, 'bold');
                    const hImg = await finalPdf.embedPng(hBytes);
                    const hDims = hImg.scale(0.7);

                    // Center text in header height (32)
                    page.drawImage(hImg, {
                        x: colX + (col.width - hDims.width) / 2,
                        y: y + (headerHeight - hDims.height) / 2 + 2,
                        width: hDims.width, height: hDims.height
                    });

                    // Vertical line on the left side of this column
                    page.drawLine({
                        start: { x: colX, y: y },
                        end: { x: colX, y: y + headerHeight },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });
                }
            };

            await drawTableHeader(currentPage, currentY);
            // After drawTableHeader, currentY is the BOTTOM of the header.
            // We want the rows to start exactly here (Header Bottom = Row Top).

            // Table Rows
            const rowHeight = 38;
            for (let i = 0; i < validPersonnel.length; i++) {
                const person = validPersonnel[i];
                if (currentY - rowHeight < 80) {
                    currentPage = addNewPage(false);
                    currentY = height - 50;
                    await drawTableHeader(currentPage, currentY);
                }

                // Draw only Left, Right, and Bottom borders instead of a full rectangle for the row
                // to avoid the double-line effect at headers and between rows

                // Left border
                currentPage.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX, y: currentY - 38 },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });
                // Right border
                currentPage.drawLine({
                    start: { x: startX + totalTableWidth, y: currentY },
                    end: { x: startX + totalTableWidth, y: currentY - 38 },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });
                // Bottom border
                currentPage.drawLine({
                    start: { x: startX, y: currentY - 38 },
                    end: { x: startX + totalTableWidth, y: currentY - 38 },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                // Calculate service text
                const calculateService = (hireDate: string | undefined) => {
                    if (!hireDate) return '-';
                    const hire = new Date(hireDate);
                    const today = new Date();
                    let years = today.getFullYear() - hire.getFullYear();
                    let months = today.getMonth() - hire.getMonth();
                    if (months < 0) { years--; months += 12; }

                    const yearsPart = years > 0 ? `${toArabicNumerals(years)} سنة` : '';
                    const monthsPart = months > 0 ? `${toArabicNumerals(months)} شهر` : '';

                    if (yearsPart && monthsPart) return `${yearsPart} و ${monthsPart}`;
                    return yearsPart || monthsPart || `${toArabicNumerals(0)} شهر`;
                };

                const rowData = [
                    toArabicNumerals(i + 1),
                    person.name,
                    person.rank || '-',
                    toArabicNumerals(person.police_number),
                    person.sub_department || '-',
                    formatDateArabic(person.hire_date),
                    person.actual_years_of_service || '-',
                    person.years_of_service_30_6 || '-',
                    ...lastThreeYears.map(year => person['eval_' + year] || '-'),
                    person.decision || '-',
                    person.notes || '-'
                ];

                let cellX = width - startX;
                for (let j = 0; j < rowData.length; j++) {
                    const colWidth = cols[j].width;
                    cellX -= colWidth;
                    const val = String(rowData[j]);
                    const vBytes = await textToImage(val, 12, 'normal');
                    const vImg = await finalPdf.embedPng(vBytes);
                    const vDims = vImg.scale(0.7);
                    // Draw text vertically centered in row (rowHeight is 38)
                    currentPage.drawImage(vImg, {
                        x: cellX + (colWidth - vDims.width) / 2,
                        y: currentY - rowHeight + (rowHeight - vDims.height) / 2 + 1,
                        width: vDims.width, height: vDims.height
                    });

                    // Internal vertical lines
                    if (cellX > startX) {
                        currentPage.drawLine({
                            start: { x: cellX, y: currentY },
                            end: { x: cellX, y: currentY - rowHeight },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });
                    }
                }
                currentY -= rowHeight;
            }

            // Signature
            if (currentY < 120) {
                currentPage = addNewPage(false);
                currentY = height - 50;
            }
            currentY -= 50;

            const dateStr = `تحريراً في : ${toArabicNumerals(todayDate)}`;
            const dateImg = await finalPdf.embedPng(await textToImage(dateStr, 16, 'bold'));
            currentPage.drawImage(dateImg, {
                x: width - startX - dateImg.scale(0.6).width,
                y: currentY,
                width: dateImg.scale(0.6).width, height: dateImg.scale(0.6).height
            });
            currentY -= 50;

            const drawSig = async (title: string, name: string, xCenter: number) => {
                const nImg = await finalPdf.embedPng(await textToImage(name, 16, '900'));
                currentPage.drawImage(nImg, {
                    x: xCenter - (nImg.scale(0.6).width / 2),
                    y: currentY,
                    width: nImg.scale(0.6).width, height: nImg.scale(0.6).height
                });
                const tImg = await finalPdf.embedPng(await textToImage(title, 16, 'normal'));
                currentPage.drawImage(tImg, {
                    x: xCenter - (tImg.scale(0.6).width / 2),
                    y: currentY - 25,
                    width: tImg.scale(0.6).width, height: tImg.scale(0.6).height
                });
            };

            await drawSig('رئيس قسم شئون الأفراد', 'عقيد / أحمد ابراهيم', width * 0.75);
            await drawSig('مدير إدارة الشئون الإدارية', 'عميد / محمد ممدوح الكفراوي', width * 0.25);

            const pdfBytes = await finalPdf.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `تقييمات_مستحقة_${new Date().getTime()}.pdf`;
            link.click();
        } catch (error) {
            console.error('PDF Export Error:', error);
            alert('حدث خطأ أثناء تصدير ملف PDF');
        } finally {
            setIsGenerating(false);
        }
    };



    return (
        <div className="min-h-screen bg-white p-4 sm:p-8 no-print-bg" dir="rtl">
            <Head title="تقرير التقييمات المستحقة" />

            <div className="no-print flex justify-center gap-6 mb-10">

                <button
                    onClick={handleExportPdf}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer disabled:opacity-50"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>جاري التحميل...</span>
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 256 256"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V40a8,8,0,0,0-16,0v84.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"></path></svg>
                            <span>تحميل ملف PDF</span>
                        </>
                    )}
                </button>

                <button
                    onClick={() => window.history.back()}
                    className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <ArrowRight className="w-5 h-5" />
                    <span>رجوع</span>
                </button>
            </div>

            <div className={`printable-wrapper active-report mx-auto bg-white ${isGenerating ? 'is-generating' : ''}`}
                style={{ width: '297mm', minHeight: '210mm', position: 'relative' }}> {/* A4 Landscape */}

                {/* Watermark removed as per request for plain white page */}

                <div className="report-content"
                    style={{ padding: '10mm', boxSizing: 'border-box', backgroundColor: '#ffffff' }}>

                    {/* Header */}
                    <div className="report-header flex justify-between items-center mb-12 border-b-2 border-black pb-4">
                        <div className="text-right w-1/4">
                            <img src={Picture2} alt="right logo" className="h-32 w-auto object-contain print-logo-sharp" />
                        </div>
                        <div className="text-center flex-1">
                            <h1 className="text-3xl font-black">قائمة الأفراد المستحقين للتقييم السنوي لعام {toArabicNumerals(new Date().getFullYear())}</h1>
                        </div>
                        <div className="text-left w-1/4 flex justify-end">
                            <img src={logoP} alt="left logo" className="h-32 w-auto object-contain print-logo-sharp" />
                        </div>
                    </div>

                    <div className="w-full">
                        <table className="master-print-table" style={{ fontSize: '14px' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '40px' }}>م</th>
                                    <th>الاسم</th>
                                    <th>الدرجة</th>
                                    <th style={{ width: '100px' }}>رقم الشرطة</th>
                                    <th>الجهة</th>
                                    <th style={{ width: '100px' }}>تاريخ التعيين</th>
                                    <th style={{ width: '130px' }}>المدة الفعلية</th>
                                    <th style={{ width: '130px' }}>المدة حتى ٣٠-٦</th>
                                    {lastThreeYears.map(year => (
                                        <th key={year} style={{ width: '60px' }}>تقييم {toArabicNumerals(year)}</th>
                                    ))}
                                    <th>القرار</th>
                                    <th>ملاحظات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {personnel.map((person, index) => (
                                    <tr key={person.id}>
                                        <td>{toArabicNumerals(index + 1)}</td>
                                        <td className="text-right font-black" style={{ textAlign: 'right', paddingRight: '8px' }}>{person.name}</td>
                                        <td>{person.rank || '-'}</td>
                                        <td className="font-bold">{toArabicNumerals(person.police_number)}</td>
                                        <td>{person.sub_department || '-'}</td>
                                        <td>{formatDateArabic(person.hire_date)}</td>
                                        <td>{toArabicNumerals(person.actual_years_of_service || '-')}</td>
                                        <td>{toArabicNumerals(person.years_of_service_30_6 || '-')}</td>
                                        {lastThreeYears.map(year => (
                                            <td key={year}>{toArabicNumerals(person['eval_' + year] || '-')}</td>
                                        ))}
                                        <td className="font-bold">{person.decision || '-'}</td>
                                        <td className="text-xs">{person.notes || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer Authority Section */}
                    <div className="report-footer mt-12 pt-8 border-t-2 border-black text-black break-inside-avoid">
                        <div className="text-right text-base mb-6">
                            <p> تحريراً في : {toArabicNumerals(todayDate)}</p>
                        </div>
                        <div className="flex justify-between items-start">
                            <div className="text-center font-bold">
                                <p className="text-base font-black text-black mb-2">عقيد / أحمد ابراهيم</p>
                                <p className="text-lg font-medium">رئيس قسم شئون الأفراد</p>
                            </div>
                            <div className="text-center font-bold">
                                <p className="text-base font-black text-black mb-2">عميد / محمد ممدوح الكفراوي</p>
                                <p className="text-lg font-medium">مدير إدارة الشئون الإدارية</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { size: A4 landscape; margin: 10mm; }
                    .printable-wrapper { box-shadow: none !important; margin: 0 !important; width: 100% !important; }
                    .no-print { display: none !important; }
                }
            ` }} />
        </div>
    );
}
