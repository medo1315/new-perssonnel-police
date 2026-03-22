import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import React, { useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import logoP from '../../../assets/logoP.png';
import Picture2 from '../../../assets/Picture2.jpg';
import './PrintStyles.css';
import { Loader2, ArrowRight } from 'lucide-react';

interface Personnel {
    id: number;
    name: string;
    police_number: string;
    rank?: string;
    department?: string;
    sub_department?: string;
    governorate?: string;
    birth_date?: string;
    hire_date?: string;
}

import { Department } from '@/types';

interface PageProps {
    personnel: Personnel[];
    filters: {
        rank_id?: string;
        sub_department_id?: string;
        department_id?: string;
        governorate_id?: string;
        search?: string;
    };
    custom_title?: string;
    sheet_name?: string;
    print_settings?: Department;
}

export default function PersonnelExportPdf({ personnel, custom_title, sheet_name, print_settings }: PageProps) {
    const reportTitle = custom_title || 'قائمة الأفراد';
    const [isGenerating, setIsGenerating] = useState(false);
    const textImageCache = useRef<Record<string, Uint8Array>>({});

    const todayDate = useMemo(
        () => formatDateArabic(new Date()),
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
            // Robust Image Loader
            // Robust Image Loader
            const loadImage = async (src: string): Promise<any> => {
                return new Promise((resolve) => {
                    const img = new Image();
                    img.crossOrigin = 'Anonymous';
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = img.naturalWidth;
                        canvas.height = img.naturalHeight;
                        const ctx = canvas.getContext('2d');
                        if (ctx) {
                            ctx.drawImage(img, 0, 0);
                            canvas.toBlob(async (blob) => {
                                if (blob) {
                                    const buffer = await blob.arrayBuffer();
                                    try {
                                        const embedded = await finalPdf.embedPng(buffer);
                                        resolve(embedded);
                                    } catch (e) {
                                        console.error('Embed PNG failed', e);
                                        resolve(null);
                                    }
                                } else {
                                    resolve(null);
                                }
                            }, 'image/png');
                        } else {
                            resolve(null);
                        }
                    };
                    img.onerror = (e) => {
                        console.error('Image load failed', src, e);
                        resolve(null);
                    };
                    img.src = src;
                });
            };

            const logoImg = await loadImage(logoP);
            const pict2Img = await loadImage(Picture2);

            const addNewPage = async (withHeader = false) => {
                const page = finalPdf.addPage([595.28, 841.89]);
                const { width, height } = page.getSize();

                // Draw Header only if requested
                if (withHeader) {
                    const drawHeaderPart = async (type: string, content: string | null, xPos: number, isRight: boolean, defaultImg: any) => {
                        if (type === 'image') {
                            let img;
                            if (content) {
                                try {
                                    const bytes = await fetch(`/storage/${content}`).then(res => res.arrayBuffer());
                                    if (content.toLowerCase().endsWith('.png')) {
                                        img = await finalPdf.embedPng(bytes);
                                    } else {
                                        img = await finalPdf.embedJpg(bytes);
                                    }
                                } catch (e) {
                                    console.error('Failed to load custom header image', e);
                                    img = defaultImg;
                                }
                            } else {
                                img = defaultImg;
                            }

                            if (img) {
                                const maxHeight = 80;
                                const scale = maxHeight / img.height;
                                const dims = img.scale(scale);

                                page.drawImage(img, {
                                    x: isRight ? xPos - dims.width : xPos,
                                    y: height - 120,
                                    width: dims.width,
                                    height: dims.height,
                                });
                            }
                        } else if (type === 'text' && content) {
                            const bytes = await textToImage(content, 18, 'bold');
                            const img = await finalPdf.embedPng(bytes);
                            const dims = img.scale(0.7);
                            page.drawImage(img, {
                                x: isRight ? xPos - dims.width : xPos,
                                y: height - 100,
                                width: dims.width,
                                height: dims.height,
                            });
                        }
                    };

                    // Right Side
                    await drawHeaderPart(
                        print_settings?.header_right_type || 'image',
                        print_settings?.header_right_content || null,
                        width - 50,
                        true,
                        pict2Img
                    );

                    // Left Side
                    await drawHeaderPart(
                        print_settings?.header_left_type || 'image',
                        print_settings?.header_left_content || null,
                        50,
                        false,
                        logoImg
                    );

                    // Center Text
                    if (print_settings?.header_center_text) {
                        const bytes = await textToImage(print_settings.header_center_text, 20, '900');
                        const img = await finalPdf.embedPng(bytes);
                        const dims = img.scale(0.7);
                        page.drawImage(img, {
                            x: (width - dims.width) / 2,
                            y: height - 100,
                            width: dims.width,
                            height: dims.height,
                        });
                    }

                    // Header line
                    page.drawLine({
                        start: { x: 50, y: height - 130 },
                        end: { x: width - 50, y: height - 130 },
                        thickness: 2,
                        color: rgb(0, 0, 0),
                    });
                }

                return page;
            };

            let currentPage = await addNewPage(true);
            let { width, height } = currentPage.getSize();
            let currentY = height - 170;

            // Cover Page content - Centered Vertically
            // Calculate total height of content block
            // Title (scaled) + gap(100) + Label(scaled) + gap(50) + Value(scaled)
            const titleFontSize = 48; // Matched to text-5xl
            const labelFontSize = 24;
            const valueFontSize = 48; // Matched to text-6xl approx

            // Prefetch images to get dimensions
            const titleBytes = await textToImage(reportTitle, titleFontSize, '900');
            const titleImg = await finalPdf.embedPng(titleBytes);
            const titleTitleDims = titleImg.scale(0.7);

            const countLabelText = 'إجمالي عدد الأفراد';
            const countLabelBytes = await textToImage(countLabelText, labelFontSize, 'bold', '#666666');
            const countLabelImg = await finalPdf.embedPng(countLabelBytes);
            const countLabelDims = countLabelImg.scale(0.7);

            const countValueText = `${toArabicNumerals(personnel.length)} فرد`;
            const countValueBytes = await textToImage(countValueText, valueFontSize, '900');
            const countValueImg = await finalPdf.embedPng(countValueBytes);
            const countValueDims = countValueImg.scale(0.7);

            const gap1 = 80;
            const gap2 = 40;
            const totalContentHeight = titleTitleDims.height + gap1 + countLabelDims.height + gap2 + countValueDims.height;

            // Header takes up ~130px. Footer ~150px.
            // Center in the readable area or just page center? Page center is safer visually.
            // Center Y (middle of content block) should be at Page Middle.
            // Draw starts from Top (Y decreases).
            // Top Y = CenterY + (TotalHeight / 2)
            const pageCenterY = height / 2;
            const startY = pageCenterY + (totalContentHeight / 2) + 50; // +50 visual adjustment for header weight

            currentY = startY;

            // Draw Title
            currentPage.drawImage(titleImg, {
                x: (width - titleTitleDims.width) / 2,
                y: currentY - titleTitleDims.height, // Draw from bottom-left of image
                width: titleTitleDims.width,
                height: titleTitleDims.height,
            });
            currentY -= (titleTitleDims.height + gap1);

            // Draw Label
            currentPage.drawImage(countLabelImg, {
                x: (width - countLabelDims.width) / 2,
                y: currentY - countLabelDims.height,
                width: countLabelDims.width,
                height: countLabelDims.height,
            });
            currentY -= (countLabelDims.height + gap2);

            // Draw Value
            currentPage.drawImage(countValueImg, {
                x: (width - countValueDims.width) / 2,
                y: currentY - countValueDims.height,
                width: countValueDims.width,
                height: countValueDims.height,
            });

            // Start Data Pages
            currentPage = await addNewPage();
            currentY = height - 150;

            // Table Columns
            const cols = [
                { label: 'م', width: 30 },
                { label: 'الاسم', width: 155 },
                { label: 'الدرجة', width: 80 },
                { label: 'رقم الشرطة', width: 80 },
                { label: 'الجهة', width: 100 },
                { label: 'المحافظة', width: 50 }
            ];

            const totalTableWidth = cols.reduce((sum, col) => sum + col.width, 0);
            const startX = (width - totalTableWidth) / 2;

            // Table Header
            currentPage.drawRectangle({
                x: startX, y: currentY, width: totalTableWidth, height: 30,
                color: rgb(0.9, 0.9, 0.9), borderColor: rgb(0, 0, 0), borderWidth: 1
            });

            let colX = width - startX;
            for (const col of cols) {
                colX -= col.width;

                // Vertical Separator
                currentPage.drawLine({
                    start: { x: colX, y: currentY },
                    end: { x: colX, y: currentY + 30 },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                const hBytes = await textToImage(col.label, 14, 'bold');
                const hImg = await finalPdf.embedPng(hBytes);
                const hDims = hImg.scale(0.7);
                currentPage.drawImage(hImg, {
                    x: colX + (col.width - hDims.width) / 2,
                    y: currentY + 7,
                    width: hDims.width, height: hDims.height
                });
            }
            currentY -= 30;

            // Table Rows
            for (let i = 0; i < personnel.length; i++) {
                const person = personnel[i];
                if (currentY < 100) {
                    currentPage = await addNewPage();
                    currentY = height - 150;

                    // Repeat Header
                    currentPage.drawRectangle({
                        x: startX, y: currentY, width: totalTableWidth, height: 30,
                        color: rgb(0.9, 0.9, 0.9), borderColor: rgb(0, 0, 0), borderWidth: 1
                    });
                    let headerX = width - startX;
                    for (const col of cols) {
                        headerX -= col.width;

                        // Vertical Separator
                        currentPage.drawLine({
                            start: { x: headerX, y: currentY },
                            end: { x: headerX, y: currentY + 30 },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });

                        const hBytes = await textToImage(col.label, 14, 'bold');
                        const hImg = await finalPdf.embedPng(hBytes);
                        const hDims = hImg.scale(0.7);
                        currentPage.drawImage(hImg, {
                            x: headerX + (col.width - hDims.width) / 2,
                            y: currentY + 7,
                            width: hDims.width, height: hDims.height
                        });
                    }
                    currentY -= 30;
                }

                currentPage.drawRectangle({
                    x: startX, y: currentY, width: totalTableWidth, height: 25,
                    borderColor: rgb(0, 0, 0), borderWidth: 1
                });

                const rowData = [
                    toArabicNumerals(i + 1),
                    person.name,
                    person.rank || '-',
                    toArabicNumerals(person.police_number),
                    person.sub_department || '-',
                    person.governorate || '-'
                ];

                let cellX = width - startX;
                for (let j = 0; j < cols.length; j++) {
                    cellX -= cols[j].width;

                    // Vertical Separator
                    currentPage.drawLine({
                        start: { x: cellX, y: currentY },
                        end: { x: cellX, y: currentY + 25 },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    const val = String(rowData[j]);
                    const vBytes = await textToImage(val, 14, 'normal');
                    const vImg = await finalPdf.embedPng(vBytes);
                    const vDims = vImg.scale(0.7);
                    currentPage.drawImage(vImg, {
                        x: cellX + (cols[j].width - vDims.width) / 2,
                        y: currentY + 5,
                        width: vDims.width, height: vDims.height
                    });
                }
                currentY -= 25;
            }

            // Footer
            if (currentY < 150) { currentPage = await addNewPage(); currentY = height - 170; }
            currentY -= 40;

            const dateStr = `تحريراً في : ${toArabicNumerals(todayDate)}`;
            const dateBytes = await textToImage(dateStr, 18, 'bold');
            const dateImg = await finalPdf.embedPng(dateBytes);
            currentPage.drawImage(dateImg, {
                x: width - 50 - dateImg.scale(0.7).width,
                y: currentY,
                width: dateImg.scale(0.7).width,
                height: dateImg.scale(0.7).height
            });

            if (print_settings?.footer_text) {
                const fBytes = await textToImage(print_settings.footer_text, 14, 'normal', '#666666');
                const fImg = await finalPdf.embedPng(fBytes);
                const fDims = fImg.scale(0.7);
                currentPage.drawImage(fImg, {
                    x: (width - fDims.width) / 2,
                    y: currentY - 20,
                    width: fDims.width,
                    height: fDims.height,
                });
            }
            currentY -= 60;

            const drawSig = async (title: string, name: string, image: string | undefined, xPos: number) => {
                if (!title && !name && !image) return;

                // Draw Signature Image first if exists
                if (image) {
                    try {
                        const bytes = image.startsWith('data:') 
                            ? Uint8Array.from(atob(image.split(',')[1]), c => c.charCodeAt(0))
                            : await fetch(`/storage/${image}`).then(res => res.arrayBuffer());
                        
                        let sigImg;
                        if (image.toLowerCase().endsWith('.png') || image.startsWith('data:image/png')) {
                            sigImg = await finalPdf.embedPng(bytes);
                        } else {
                            sigImg = await finalPdf.embedJpg(bytes);
                        }

                        if (sigImg) {
                            const dims = sigImg.scale(0.4);
                            currentPage.drawImage(sigImg, {
                                x: xPos - (dims.width / 2),
                                y: currentY - 5,
                                width: dims.width, height: dims.height
                            });
                        }
                    } catch (e) {
                        console.error('Failed to load signature image', e);
                    }
                }

                if (name) {
                    const nImg = await finalPdf.embedPng(await textToImage(name, 18, '900'));
                    currentPage.drawImage(nImg, {
                        x: xPos - (nImg.scale(0.7).width / 2),
                        y: currentY - 30,
                        width: nImg.scale(0.7).width, height: nImg.scale(0.7).height
                    });
                }
                
                if (title) {
                    const tImg = await finalPdf.embedPng(await textToImage(title, 18, 'normal'));
                    currentPage.drawImage(tImg, {
                        x: xPos - (tImg.scale(0.7).width / 2),
                        y: currentY - 60,
                        width: tImg.scale(0.7).width, height: tImg.scale(0.7).height
                    });
                }
            };

            // Sheet name in PDF
            if (sheet_name) {
                const sheetBytes = await textToImage(`اسم الشيت: ${sheet_name}`, 18, 'bold');
                const sheetImg = await finalPdf.embedPng(sheetBytes);
                currentPage.drawImage(sheetImg, {
                    x: width - 50 - sheetImg.scale(0.7).width,
                    y: currentY,
                    width: sheetImg.scale(0.7).width,
                    height: sheetImg.scale(0.7).height
                });
                currentY -= 40;
            }

            // Signatures
            if (print_settings?.signatures) {
                const sigs = print_settings.signatures;
                // Draw Right
                if (sigs.right.label || sigs.right.name || sigs.right.image) {
                    await drawSig(sigs.right.label, sigs.right.name, sigs.right.image, width * 0.75);
                }
                // Draw Left
                if (sigs.left.label || sigs.left.name || sigs.left.image) {
                    await drawSig(sigs.left.label, sigs.left.name, sigs.left.image, width * 0.25);
                }
            } else {
                // Default fallback
                await drawSig('رئيس قسم شئون الأفراد', 'عقيد / أحمد ابراهيم', undefined, width * 0.75);
                await drawSig('مدير إدارة الشئون الإدارية', 'عميد / محمد ممدوح الكفراوي', undefined, width * 0.25);
            }

            const pdfBytes = await finalPdf.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            const fileName = sheet_name || reportTitle;
            link.download = `${fileName}_${new Date().getTime()}.pdf`;
            link.click();
        } catch (error) {
            console.error('PDF Export Error:', error);
            alert('حدث خطأ أثناء تصدير ملف PDF');
        } finally {
            setIsGenerating(false);
        }
    };

    // Calculate age from birth date
    const calculateAge = (birthDate: string | undefined) => {
        if (!birthDate) return '-';
        const birth = new Date(birthDate);
        const today = new Date();
        let years = today.getFullYear() - birth.getFullYear();
        let months = today.getMonth() - birth.getMonth();
        let days = today.getDate() - birth.getDate();
        if (days < 0) {
            months--;
            const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }
        return `${toArabicNumerals(years)} سنة ${toArabicNumerals(months)} شهر ${toArabicNumerals(days)} يوم`;
    };

    // Calculate service years
    const calculateService = (hireDate: string | undefined) => {
        if (!hireDate) return '-';
        const hire = new Date(hireDate);
        const today = new Date();
        let years = today.getFullYear() - hire.getFullYear();
        let months = today.getMonth() - hire.getMonth();
        if (months < 0) { years--; months += 12; }
        return `${toArabicNumerals(years)} سنة`;
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title={`${reportTitle} - تصدير`} />

            <div className="no-print flex justify-center gap-6 mb-10">
                <button
                    onClick={() => window.history.back()}
                    className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-10 py-4 rounded-xl shadow-lg font-bold transition-all transform active:scale-95 cursor-pointer"
                >
                    <ArrowRight className="w-5 h-5" />
                    <span>رجوع</span>
                </button>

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
            </div>

            <div className={`printable-wrapper active-report mx-auto shadow-2xl bg-white my-10 ${isGenerating ? 'is-generating' : ''}`}
                style={{ width: '210mm', minHeight: '297mm', position: 'relative' }}>

                {/* Watermark removed */}


                <div className="report-content"
                    style={{ padding: '10mm', boxSizing: 'border-box', width: '210mm', minHeight: '297mm', backgroundColor: '#ffffff' }}>

                    {/* Header */}
                    <div className="report-header text-center mb-8">
                        <h1 className="text-2xl font-black mb-2">{print_settings?.name || ''}</h1>
                        <h2 className="text-xl font-bold border-b-2 border-black pb-2 inline-block px-10">{reportTitle}</h2>
                    </div>


                    {/* Data Table Pages */}
                    <div className="space-y-0">

                        <div className="w-full">
                            <table className="master-print-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '35px', fontSize: '20px' }}>م</th>
                                        <th style={{ fontSize: '20px' }}>الاسم</th>
                                        <th style={{ fontSize: '20px' }}>الدرجة</th>
                                        <th style={{ width: '100px', fontSize: '20px' }}>رقم الشرطة</th>
                                        <th style={{ fontSize: '20px' }}>الجهة</th>
                                        <th style={{ fontSize: '20px' }}>المحافظة</th>
                                        <th style={{ width: '90px', fontSize: '18px' }}>تاريخ التعيين</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {personnel.map((person, index) => (
                                        <tr key={person.id}>
                                            <td style={{ fontSize: '18px' }}>{toArabicNumerals(index + 1)}</td>
                                            <td className="text-right font-black" style={{ textAlign: 'right', paddingRight: '10px', fontSize: '18px' }}>{person.name}</td>
                                            <td style={{ fontSize: '18px' }}>{person.rank || '-'}</td>
                                            <td className="font-black" style={{ fontSize: '18px' }}>{toArabicNumerals(person.police_number)}</td>
                                            <td style={{ fontSize: '18px' }}>{person.sub_department || '-'}</td>
                                            <td style={{ fontSize: '18px' }}>{person.governorate || '-'}</td>
                                            <td style={{ fontSize: '16px' }}>{formatDateArabic(person.hire_date)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Footer Authority Section */}
                    <div className="report-footer mt-16 pt-10 border-t-4 border-black text-black break-inside-avoid">
                        <div className="text-right text-xl mb-8 font-bold">
                            <p> تحريراً في : {toArabicNumerals(todayDate)}</p>
                        </div>
                        {print_settings?.footer_text && (
                            <p className="text-center text-lg text-gray-600 mb-6 font-bold">{print_settings.footer_text}</p>
                        )}
                        <div className="flex justify-between items-start flex-row-reverse px-10">
                            {print_settings?.signatures ? (
                                <>
                                    {/* Right Signature */}
                                    <div className="text-center min-w-[150px]">
                                        <p className="text-2xl font-black text-black mb-1">{print_settings.signatures.right.name}</p>
                                        <p className="text-xl font-bold">{print_settings.signatures.right.label}</p>
                                    </div>

                                    {/* Left Signature */}
                                    <div className="text-center min-w-[150px]">
                                        <p className="text-2xl font-black text-black mb-1">{print_settings.signatures.left.name}</p>
                                        <p className="text-xl font-bold">{print_settings.signatures.left.label}</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="text-center">
                                        <p className="text-2xl font-black text-black mb-2">عقيد / أحمد ابراهيم</p>
                                        <p className="text-xl font-bold">رئيس قسم شئون الأفراد</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-black text-black mb-2">عميد / محمد ممدوح الكفراوي</p>
                                        <p className="text-xl font-bold">مدير إدارة الشئون الإدارية</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Page Numbering Placeholder */}
                    <div className="page-footer-number"></div>
                </div>
            </div>
        </div>
    );
}

