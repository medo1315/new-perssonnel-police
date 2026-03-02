
import { toArabicNumerals } from '@/lib/utils';
import React, { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import logoP from '../../../assets/logoP.png';
import Picture2 from '../../../assets/Picture2.jpg';
import { Button } from '@/components/ui/button';
import { FileDown, Loader2 } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import { RECORD_TYPES } from '@/types/records.types';

// Configure PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface RecordAttachment {
    id: number;
    file_name: string;
    stored_name: string;
    file_type: string;
    file_url: string;
    file_size: number;
}

interface PersonnelRecord {
    id: number;
    record_type: string;
    description?: string;
    attachments: RecordAttachment[];
}

interface PageProps {
    person: {
        id: number;
        name: string;
        police_number: string;
        rank?: string;
        department?: string;
        sub_department?: string;
    };
    records: PersonnelRecord[];
}

const recordTypeLabels: Record<string, string> = {
    // Standard types from RECORD_TYPES
    ...RECORD_TYPES.reduce((acc, type) => ({ ...acc, [type.id]: type.name }), {}),

    // Arabic variations and Numerals compatibility
    '6-police': 'ملف ٦ شرطة',


};
const PDFAttachmentViewer = ({ url }: { url: string }) => {
    const [numPages, setNumPages] = useState<number>(0);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    return (
        <div className="pdf-container w-full flex flex-col items-center">
            <Document
                file={url}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                    <div className="flex items-center justify-center p-10">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                        <span className="mr-2 text-gray-500">جاري تحميل الملف...</span>
                    </div>
                }
                error={
                    <div className="p-4 text-red-500 bg-red-50 rounded border border-red-200 text-center">
                        فشل تحميل ملف PDF
                    </div>
                }
                className="w-full"
            >
                {Array.from(new Array(numPages), (el, index) => (
                    <div key={`page_${index + 1}`} className="mb-2">
                        <Page
                            pageNumber={index + 1}
                            width={750} // 210mm approx width minus padding
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                        />
                    </div>
                ))}
            </Document>
        </div>
    );
};

export default function RecordsReport({ person, records }: PageProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const todayDate = useMemo(
        () => new Date().toLocaleDateString('ar-EG-u-nu-arab', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }),
        [],
    );

    // Helper to render Arabic text to image bytes for PDF embedding
    const textToImage = async (text: string, fontSize: number = 30, fontWeight: string = 'bold', color: string = '#000000'): Promise<Uint8Array> => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');

        // Estimate width (generous formatting)
        // Use Cairo font to match the UI
        ctx.font = `${fontWeight} ${fontSize}px "Cairo", "Almarai", "Arial", sans-serif`;
        const textMetrics = ctx.measureText(text);
        const width = textMetrics.width + 40; // Padding
        const height = fontSize * 2.0; // More height for ascenders/descenders

        canvas.width = width;
        canvas.height = height;

        // Re-apply font after resize
        ctx.font = `${fontWeight} ${fontSize}px "Cairo", "Almarai", "Arial", sans-serif`;
        ctx.fillStyle = color;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        // Draw text
        ctx.fillText(text, width / 2, height / 2);

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)));
                }
            }, 'image/png');
        });
    };

    // Helper to convert any image URL (like SVG) to PNG bytes
    const imageUrlToPngBytes = async (url: string): Promise<Uint8Array> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas context not available'));
                    return;
                }
                ctx.drawImage(img, 0, 0);
                canvas.toBlob((blob) => {
                    if (blob) {
                        blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)));
                    } else {
                        reject(new Error('Failed to convert image to blob'));
                    }
                }, 'image/png');
            };
            img.onerror = (e) => reject(e);
            img.src = url;
        });
    };

    // Helper to convert any image source (URL or Base64) to PNG bytes safely
    const toPngBytes = async (src: string): Promise<Uint8Array> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas context failed'));
                    return;
                }
                ctx.drawImage(img, 0, 0);
                canvas.toBlob((blob) => {
                    if (blob) {
                        blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)));
                    } else {
                        reject(new Error('Canvas toBlob failed'));
                    }
                }, 'image/png');
            };
            img.onerror = (err) => reject(err);
            img.src = src;
        });
    };

    // Helper to convert Bytes to Base64 for loading into Image object
    const bytesToBase64 = (bytes: Uint8Array): string => {
        let binary = '';
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    };

    const handleExportPdf = async () => {
        setIsGenerating(true);
        try {
            const { PDFDocument, rgb } = await import('pdf-lib');
            const finalPdf = await PDFDocument.create();

            // --- 1. PERSON COVER PAGE ---
            const coverPage = finalPdf.addPage([595.28, 841.89]); // A4
            const { width, height } = coverPage.getSize();

            // -- Double Border Frame --
            const frameMargin = 40;
            const frameY = 50;
            const frameH = height - 100;

            // Outer Line
            coverPage.drawRectangle({
                x: frameMargin,
                y: frameY,
                width: width - (frameMargin * 2),
                height: frameH,
                borderColor: rgb(0, 0, 0),
                borderWidth: 3,
            });
            // Inner Line
            coverPage.drawRectangle({
                x: frameMargin + 5,
                y: frameY + 5,
                width: width - (frameMargin * 2) - 10,
                height: frameH - 10,
                borderColor: rgb(0, 0, 0),
                borderWidth: 1,
            });

            // -- Title Section with Gray Background --
            const titleBoxY = height - 200;
            const titleBoxH = 60;

            // Gray Bar
            coverPage.drawRectangle({
                x: frameMargin + 20,
                y: titleBoxY,
                width: width - (frameMargin * 2) - 40,
                height: titleBoxH,
                color: rgb(0.95, 0.96, 0.97), // gray-100 equivalent
            });

            // Banner Borders (Top and Bottom)
            const gray300 = rgb(0.8, 0.8, 0.8);
            coverPage.drawLine({
                start: { x: frameMargin + 20, y: titleBoxY },
                end: { x: width - frameMargin - 20, y: titleBoxY },
                thickness: 1,
                color: gray300,
            });
            coverPage.drawLine({
                start: { x: frameMargin + 20, y: titleBoxY + titleBoxH },
                end: { x: width - frameMargin - 20, y: titleBoxY + titleBoxH },
                thickness: 1,
                color: gray300,
            });

            // Title Text
            const titleBytes = await textToImage('سجل الفرد', 40, '900');
            const titleImage = await finalPdf.embedPng(titleBytes);
            const titleDims = titleImage.scale(0.8);
            coverPage.drawImage(titleImage, {
                x: (width - titleDims.width) / 2,
                y: titleBoxY + (titleBoxH - titleDims.height) / 2,
                width: titleDims.width,
                height: titleDims.height,
            });

            // -- Detailed Data Section --
            let currentY = titleBoxY - 80;

            // Helper to draw centered field
            // Helper to draw centered field
            const drawCenteredField = async (label: string, value: string, yPos: number, valSize: number = 36) => {
                // Label (Gray)
                const labelBytes = await textToImage(label, 18, 'normal', '#6b7280'); // text-gray-500
                const labelImg = await finalPdf.embedPng(labelBytes);
                const labelDims = labelImg.scale(0.8);

                coverPage.drawImage(labelImg, {
                    x: (width - labelDims.width) / 2,
                    y: yPos,
                    width: labelDims.width,
                    height: labelDims.height,
                });

                // Value (Black)
                const valBytes = await textToImage(toArabicNumerals(value), valSize, '900', '#000000'); // Black, Heavy
                const valImg = await finalPdf.embedPng(valBytes);
                const valDims = valImg.scale(0.8);

                coverPage.drawImage(valImg, {
                    x: (width - valDims.width) / 2,
                    y: yPos - 40, // Below label
                    width: valDims.width,
                    height: valDims.height,
                });

                return yPos - 80; // Return next Y
            };

            // Load Logo for Watermark (Convert SVG/IMG to PNG bytes)
            let logoImg: any;
            try {
                // Use new safely converter
                const logoPngBytes = await toPngBytes(logoP);
                logoImg = await finalPdf.embedPng(logoPngBytes);
            } catch (e) {
                console.error('Failed to load watermark logo', e);
            }

            // Watermark drawing helper removed


            // Watermark removed


            // 1. Name
            currentY = await drawCenteredField('الاسم الرباعي', person.name, currentY, 40);

            // Divider
            coverPage.drawLine({
                start: { x: frameMargin + 100, y: currentY + 20 },
                end: { x: width - frameMargin - 100, y: currentY + 20 },
                thickness: 1,
                color: rgb(0.8, 0.8, 0.8),
            });
            currentY -= 40;

            // 2. Rank & Police Number (Side-by-Side)
            const rowY = currentY;

            // Right Side: Rank (First in visual RTL)
            // Center of right half = Width * 0.75 (approx)
            // Actually, let's calculate exact centers.
            const rightCenter = width * 0.75;
            const leftCenter = width * 0.25;

            // Draw Rank (Right)
            const rankLabelBytes = await textToImage('الدرجة', 20, 'bold', '#6b7280');
            const rankLabelImg = await finalPdf.embedPng(rankLabelBytes);
            const rankLabelDims = rankLabelImg.scale(0.8);
            coverPage.drawImage(rankLabelImg, {
                x: rightCenter - (rankLabelDims.width / 2),
                y: rowY,
                width: rankLabelDims.width,
                height: rankLabelDims.height,
            });

            const rankValBytes = await textToImage(person.rank || '-', 32, '900');
            const rankValImg = await finalPdf.embedPng(rankValBytes);
            const rankValDims = rankValImg.scale(0.8);
            coverPage.drawImage(rankValImg, {
                x: rightCenter - (rankValDims.width / 2),
                y: rowY - 40,
                width: rankValDims.width,
                height: rankValDims.height,
            });

            // Left Side: Police Number
            const numLabelBytes = await textToImage('رقم الشرطة', 20, 'bold', '#6b7280');
            const numLabelImg = await finalPdf.embedPng(numLabelBytes);
            const numLabelDims = numLabelImg.scale(0.8);
            coverPage.drawImage(numLabelImg, {
                x: leftCenter - (numLabelDims.width / 2),
                y: rowY,
                width: numLabelDims.width,
                height: numLabelDims.height,
            });

            const numValBytes = await textToImage(toArabicNumerals(person.police_number), 32, '900');
            const numValImg = await finalPdf.embedPng(numValBytes);
            const numValDims = numValImg.scale(0.8);
            coverPage.drawImage(numValImg, {
                x: leftCenter - (numValDims.width / 2),
                y: rowY - 40,
                width: numValDims.width,
                height: numValDims.height,
            });

            // Move Y down for next section
            currentY = rowY - 80;

            // 3. Department (Centered)
            currentY = await drawCenteredField('الجهة', person.sub_department || '-', currentY);

            // Footer Note inside frame
            const footerBytes = await textToImage('وثيقة رسمية - وزارة الداخلية', 14, 'bold');
            const footerImg = await finalPdf.embedPng(footerBytes);
            const footerDims = footerImg.scale(0.8);
            coverPage.drawImage(footerImg, {
                x: (width - footerDims.width) / 2,
                y: frameY + 30,
                width: footerDims.width,
                height: footerDims.height,
            });


            // --- 2. RECORDS Loop ---
            for (const [i, record] of records.entries()) {
                if (record.attachments.length === 0) continue;

                // --- Record Separator Page ---
                const separatorPage = finalPdf.addPage([595.28, 841.89]);
                // Watermark removed


                // Draw Border Box
                const sepBoxSize = 300;
                const sepBoxWidth = 400; // Reverted to 400
                separatorPage.drawRectangle({
                    x: (width - sepBoxWidth) / 2,
                    y: (height - sepBoxSize) / 2,
                    width: sepBoxWidth,
                    height: sepBoxSize,
                    borderColor: rgb(0, 0, 0),
                    borderWidth: 4,
                });

                // Draw Record Title
                const recordTitle = recordTypeLabels[record.record_type] || record.record_type;
                const recTitleBytes = await textToImage(recordTitle, 36, '900');
                const recTitleImg = await finalPdf.embedPng(recTitleBytes);
                const recDims = recTitleImg.scale(0.8);

                separatorPage.drawImage(recTitleImg, {
                    x: (width - recDims.width) / 2,
                    y: (height - recDims.height) / 2,
                    width: recDims.width,
                    height: recDims.height,
                });


                // --- Attachments ---
                for (const [j, attachment] of record.attachments.entries()) {
                    try {
                        const response = await fetch(attachment.file_url);
                        const fileBytes = await response.arrayBuffer();

                        if (attachment.file_type === 'application/pdf') {
                            const attachmentPdf = await PDFDocument.load(fileBytes);
                            const copiedPages = await finalPdf.copyPages(attachmentPdf, attachmentPdf.getPageIndices());
                            copiedPages.forEach((page: any) => {
                                const newPage = finalPdf.addPage(page);
                                // Note: copying pages keeps original content, drawing on top might be obscured or obscure content.
                                // We'll try to draw watermark ON TOP with transparency.
                                // But since copied pages have content, better draw it first? No, we addPage(page).
                                // We can't easily inject background into copied PDF pages without side effects,
                                // but we can draw on top.
                                // For scanned docs, drawing on top is visibility issue.
                                // Let's skip watermark on actual Attachment pages to avoid messing up the doc legibility,
                                // OR draw it very faint on top. Let's do ON TOP for consistency.
                                // Watermark removed

                                // Actually, user said "once per page". If attachment is full page image, mark will be hidden or hide text.
                                // Let's apply to Image pages we build ourselves, maybe skip imported PDFs.
                            });
                        } else if (attachment.file_type.startsWith('image/')) {
                            // SAFER IMAGE EMBEDDING
                            // Instead of trusting file_type, we convert ALL images to PNG via Canvas first.
                            // This handles JPG, PNG, WebP, and mislabeled files.
                            let image;
                            try {
                                const base64 = bytesToBase64(new Uint8Array(fileBytes));
                                const dataUrl = `data:${attachment.file_type};base64,${base64}`;
                                const pngBytes = await toPngBytes(dataUrl);
                                image = await finalPdf.embedPng(pngBytes);
                            } catch (imgErr) {
                                console.error('Image conversion failed, trying fallback embed', imgErr);
                                // Fallback to direct embed if canvas fails (unlikely)
                                if (attachment.file_type === 'image/png') {
                                    image = await finalPdf.embedPng(fileBytes);
                                } else {
                                    image = await finalPdf.embedJpg(fileBytes);
                                }
                            }

                            // Check if this is the VERY LAST attachment of the VERY LAST record
                            const isTotalLast = (i === records.length - 1) && (j === record.attachments.length - 1);

                            const imagePage = finalPdf.addPage([595.28, 841.89]);
                            // Watermark removed

                            // Note: We draw image AFTER watermark to keep watermark in background?
                            // No, standard draw order.

                            // Scale to fit full page with minimal margins
                            const maxWidth = imagePage.getWidth();
                            let maxHeight = imagePage.getHeight();

                            // IF IT IS THE LAST PAGE, REDUCE HEIGHT TO FIT FOOTER
                            if (isTotalLast) {
                                maxHeight = maxHeight - 180; // Reserve 180px for footer
                            }

                            const imgDims = image.scale(Math.min(
                                maxWidth / image.width,
                                maxHeight / image.height
                            ));

                            // If last page, align top so there is space at bottom
                            // Actually, if we reserve space at bottom, we should just center in the AVAILABLE space or align top?
                            // Let's center in the reduced space (effectively pushing it up)
                            // The available height is (height - 180). Center in that.
                            const effectiveH = isTotalLast ? (imagePage.getHeight() - 150) : imagePage.getHeight();
                            // Using 150 to be safe

                            imagePage.drawImage(image, {
                                x: (maxWidth - imgDims.width) / 2,
                                y: (effectiveH - imgDims.height) / 2 + (isTotalLast ? 150 : 0), // Shift up
                                width: imgDims.width,
                                height: imgDims.height,
                            });
                        }
                    } catch (error) {
                        console.error(`Error processing attachment ${attachment.file_name}:`, error);
                    }
                }
            }

            // --- DRAW FOOTER ON THE LAST PAGE ---
            // The loop finishes adding pages. Now we draw signatures on the *last added page*.
            if (finalPdf.getPageCount() > 0) {
                const lastPage = finalPdf.getPage(finalPdf.getPageCount() - 1);
                const { width } = lastPage.getSize();

                const footerY = 50; // Bottom margin

                // 1. Date (Right)
                const dateText = `تحريراً في : ${toArabicNumerals(todayDate)}`;
                const dateBytes = await textToImage(dateText, 18, 'bold');
                const dateImg = await finalPdf.embedPng(dateBytes);
                const dateDims = dateImg.scale(0.7);
                lastPage.drawImage(dateImg, {
                    x: width - 50 - dateDims.width,
                    y: footerY + 80,
                    width: dateDims.width,
                    height: dateDims.height,
                });

                // 2. Signatures (Left & Center)
                // Manager (Left) - Left side on PDF, but visually "Left" means left for the reader.
                // In provided code, Left logo is on Left (startX=50). Right logo on Right.
                // Request: Colonel (Right) - Brigadier (Left).

                // Manager (Brigadier) - LEFT
                const mgrDid = 'مدير إدارة الشئون الإدارية';
                const mgrName = 'عميد / محمد ممدوح الكفراوي';

                const mgrNameBytes = await textToImage(mgrName, 18, '900');
                const mgrNameImg = await finalPdf.embedPng(mgrNameBytes);
                const mgrNameDims = mgrNameImg.scale(0.7);

                const mgrDidBytes = await textToImage(mgrDid, 18, 'normal');
                const mgrDidImg = await finalPdf.embedPng(mgrDidBytes);
                const mgrDidDims = mgrDidImg.scale(0.7);

                // Draw Name above Title
                lastPage.drawImage(mgrNameImg, {
                    x: 50 + (mgrDidDims.width - mgrNameDims.width) / 2,
                    y: footerY + 50,
                    width: mgrNameDims.width,
                    height: mgrNameDims.height,
                });
                lastPage.drawImage(mgrDidImg, {
                    x: 50 + (mgrNameDims.width - mgrDidDims.width) / 2, // Center title below name
                    y: footerY + 20,
                    width: mgrDidDims.width,
                    height: mgrDidDims.height,
                });


                // Head (Colonel) - RIGHT
                const headDid = 'رئيس قسم شئون الأفراد';
                const headName = 'عقيد / أحمد ابراهيم';

                const headNameBytes = await textToImage(headName, 18, '900');
                const headNameImg = await finalPdf.embedPng(headNameBytes);
                const headNameDims = headNameImg.scale(0.7);

                const headDidBytes = await textToImage(headDid, 18, 'normal');
                const headDidImg = await finalPdf.embedPng(headDidBytes);
                const headDidDims = headDidImg.scale(0.7);

                // Place on the Right side. xPos around width * 0.75
                const rightX = width * 0.75;

                lastPage.drawImage(headNameImg, {
                    x: rightX - (headNameDims.width / 2),
                    y: footerY + 50,
                    width: headNameDims.width,
                    height: headNameDims.height,
                });
                lastPage.drawImage(headDidImg, {
                    x: rightX - (headDidDims.width / 2),
                    y: footerY + 20,
                    width: headDidDims.width,
                    height: headDidDims.height,
                });

                // Line
                lastPage.drawLine({
                    start: { x: 50, y: footerY + 90 },
                    end: { x: width - 50, y: footerY + 90 },
                    thickness: 4,
                    color: rgb(0, 0, 0),
                });
            }

            const pdfBytes = await finalPdf.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `سجلات_${person.name}.pdf`;
            link.click();
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('حدث خطأ أثناء إنشاء ملف PDF. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8 no-print-bg" dir="rtl">
            <Head title={`سجلات - ${person.name}`} />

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

            <div className="printable-wrapper active-report mx-auto shadow-2xl bg-white my-10"
                style={{ width: '210mm', minHeight: '297mm', position: 'relative' }}>

                {/* Watermark removed */}


                <div className="report-content"
                    style={{ padding: '5mm 15mm 15mm 15mm', boxSizing: 'border-box', width: '210mm', minHeight: '297mm', backgroundColor: '#ffffff' }}>

                    {/* Header */}
                    <div className="report-header flex justify-between items-center mb-4 border-b-2 border-black pb-2">
                        <div className="text-right w-1/4">
                            <img src={Picture2} alt="right logo" className="h-28 w-auto object-contain print-logo-sharp" />
                        </div>
                        <div className="text-center flex-1">
                            {/* Empty center */}
                        </div>
                        <div className="text-left w-1/4 flex justify-end">
                            <img src={logoP} alt="left logo" className="h-28 w-28 object-contain print-logo-sharp" />
                        </div>
                    </div>

                    {/* First Page Content - Official Certificate Design */}
                    <div className="first-page-cover flex flex-col justify-center items-center flex-1" style={{ minHeight: '600px' }}>

                        {/* Main Double Border Container */}
                        <div className="w-full h-full border-4 border-double border-gray-800 p-8 flex flex-col items-center bg-white shadow-sm relative" style={{ minHeight: '950px' }}>

                            {/* Watermark removed */}


                            {/* Header Banner */}
                            <div className="w-full bg-gray-100 border-y border-gray-300 py-6 mb-8 mt-8 flex justify-center items-center print:justify-center">
                                <h1 className="text-5xl font-black text-black w-full m-0 print:text-center" style={{ textAlign: 'center', width: '100%' }}>سجل الفرد</h1>
                            </div>

                            {/* Center Content Wrapper - Pushes content to exact middle */}
                            <div className="flex-1 flex flex-col justify-center items-center w-full z-10 px-4">
                                <div className="flex flex-col items-center gap-16 w-full max-w-3xl text-center">

                                    <div className="w-full flex flex-col items-center">
                                        <p className="text-gray-500 text-xl mb-4 font-bold">الاسم الرباعي</p>
                                        <p className="text-3xl font-black text-black pb-6 border-b-2 border-gray-200 leading-tight text-center">{person.name}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-12 w-full">
                                        <div className="flex flex-col items-center">
                                            <p className="text-gray-500 text-xl mb-3 font-bold">الدرجة الحالية</p>
                                            <p className="text-3xl font-black text-black text-center">{person.rank || '-'}</p>
                                        </div>
                                        <div className="flex flex-col items-center">
                                            <p className="text-gray-500 text-xl mb-3 font-bold">رقم الشرطة</p>
                                            <p className="text-3xl font-black text-black">{toArabicNumerals(person.police_number)}</p>
                                        </div>
                                    </div>

                                    <div className="w-full flex flex-col items-center pt-4">
                                        <p className="text-gray-500 text-xl mb-3 font-bold">الجهة</p>
                                        <p className="text-4xl font-black text-black text-center">{person.sub_department || '-'}</p>
                                    </div>

                                </div>
                            </div>

                            {/* Footer stamp-like text */}
                            <div className="mt-8 pt-8 opacity-70 mb-8">
                                <p className="text-base font-bold border-t-2 border-black pt-4 px-12 tracking-wide">وثيقة رسمية - وزارة الداخلية</p>
                            </div>

                        </div>
                    </div>

                    {/* Records Sections */}
                    <div className="space-y-0">
                        {records.length > 0 ? (
                            records.map((record, rIndex) => { // Added index to map
                                if (record.attachments.length === 0) return null;
                                if (record.attachments.length === 0) return null;
                                return (
                                    <React.Fragment key={record.id}>
                                        {/* Record Separator Page */}
                                        <div className="record-separator-page w-full h-full flex flex-col justify-center items-center relative page-break-before-always" style={{ minHeight: '1000px', width: '100%' }}>
                                            <div className="border-4 border-black py-20 px-10 bg-white flex flex-col items-center justify-center z-10 mx-auto" style={{ width: '400px', textAlign: 'center' }}>
                                                <h1 className="text-5xl font-black m-0 leading-tight" style={{ textAlign: 'center', width: '100%' }}>{recordTypeLabels[record.record_type] || record.record_type}</h1>
                                            </div>
                                            {/* Watermark removed */}

                                        </div>

                                        <div className="record-content">
                                            {record.attachments.map((attachment, attIndex) => {
                                                const isTotalLast = (rIndex === records.length - 1) && (attIndex === record.attachments.length - 1);

                                                return (
                                                    <div key={attachment.id} className="attachment-item">
                                                        {/* Optional: Attachment Title/Header if needed, currently just content */}

                                                        {attachment.file_type.startsWith('image/') ? (
                                                            <div className={`flex justify-center w-full relative ${isTotalLast ? 'h-auto mb-4' : 'h-full page-break-after-always'}`}
                                                                style={{
                                                                    minHeight: isTotalLast ? 'auto' : '1000px',
                                                                    height: isTotalLast ? 'auto' : 'auto',
                                                                    alignItems: 'center'
                                                                }}>
                                                                {/* Watermark removed */}

                                                                <img
                                                                    src={attachment.file_url}
                                                                    alt={attachment.file_name}
                                                                    className={`w-full object-contain ${isTotalLast ? 'max-h-[800px]' : 'max-h-[1000px]'}`}
                                                                />
                                                            </div>
                                                        ) : attachment.file_type === 'application/pdf' ? (
                                                            <PDFAttachmentViewer url={attachment.file_url} />
                                                        ) : (
                                                            <div className="w-full h-48 bg-gray-100 rounded border border-gray-300 flex items-center justify-center">
                                                                <div className="text-center">
                                                                    <FileDown className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                                                                    <p className="text-sm text-gray-500">ملف غير مدعوم للمعاينة</p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </React.Fragment>
                                );
                            })
                        ) : (
                            <div className="text-center py-32 border-4 border-dashed border-gray-100 rounded-3xl print:border-gray-300">
                                <p className="text-gray-300 font-black text-2xl tracking-widest print:text-gray-500">لا توجد سجلات متاحة</p>
                            </div>
                        )}
                    </div>

                    {/* Footer Authority Section - Flows naturally, no forced break */}
                    <div className="report-footer mt-24 pt-10 border-t-2 border-black text-black">
                        <div className="text-right text-base mb-8">
                            <p> تحريراً في : {toArabicNumerals(todayDate)}</p>
                        </div>
                        <div className="flex justify-between items-start">
                            <div className="text-center font-bold">
                                <p className="text-base font-black mb-2">عقيد / أحمد ابراهيم</p>
                                <p className="text-base font-medium">رئيس قسم شئون الأفراد</p>
                            </div>
                            <div className="text-center font-bold">
                                <p className="text-base font-black mb-2">عميد / محمد ممدوح الكفراوي</p>
                                <p className="text-lg font-medium">مدير إدارة الشئون الإدارية</p>
                            </div>
                        </div>
                    </div>

                    <div className="page-footer-number"></div>
                </div >
            </div >

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0;
                    }
                    body {
                        counter-reset: pageNumber 0;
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
                        height: auto !important;
                        min-height: 297mm !important;
                        overflow: visible !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .bg-gray-100 { 
                        background-color: #e5e7eb !important; 
                        box-shadow: inset 0 0 0 1000px #e5e7eb !important;
                    }
                    .bg-gray-50 { 
                        background-color: #f3f4f6 !important; 
                        box-shadow: inset 0 0 0 1000px #f3f4f6 !important;
                    }
                    .bg-white { 
                        background-color: #ffffff !important; 
                        box-shadow: inset 0 0 0 1000px #ffffff !important;
                    }
                    /* Separator Page Styles */
                    .record-separator-page {
                        page-break-before: always !important;
                        page-break-after: always !important;
                        display: flex !important;
                        height: 290mm !important; /* Full page height */
                        width: 100% !important; /* Ensure it spans full width for centering */
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                        text-align: center;
                    }

                    .attachment-item {
                        page-break-inside: avoid;
                        margin-bottom: 2rem;
                        display: block;
                    }
                    
                    /* Prevent breaking directly after Main Header */
                    .report-header, .person-info-section, .report-title {
                        page-break-after: avoid;
                    }
                    /* But encourage break before the first separator */
                    .space-y-0 > :first-child .record-separator-page {
                         page-break-before: always;
                    }
                }
                .report-header *, .report-footer *, .record-separator-page h2 {
                    color: #000 !important;
                }
                
                /* React PDF Styles */
                .react-pdf__Page__canvas {
                    margin: 0 auto;
                    width: 100% !important;
                    height: auto !important;
                }
                
                /* Fixed Watermark for Print */
                .print-watermark {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 80%;
                    max-width: 500px;
                    opacity: 0.05;
                    z-index: -1;
                    pointer-events: none;
                    display: none; /* Hidden by default in screen view if desired, or visible */
                }
                @media print {
                    .print-watermark {
                        display: block !important;
                        position: fixed; /* Fixed positions repeat on every printed page in most browsers */
                        top: 50%;
                        left: 50%;
                    }
                }
            `}} />
        </div >
    );
}
