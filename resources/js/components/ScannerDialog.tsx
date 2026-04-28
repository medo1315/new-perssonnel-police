import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, Scan, RefreshCw, Check, X, Monitor, Download } from 'lucide-react';
import { toast } from 'sonner';

import axios from 'axios';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ScannerDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCapture: (file: File) => void;
}

const BRIDGE_PROTOCOL_URL = 'scanner-bridge://start';
const BRIDGE_BASE_URL = 'http://127.0.0.1:3500';
const BRIDGE_DOWNLOAD_URL = '/api/scanner/bridge/download';
const REQUIRED_BRIDGE_VERSION = '1.1.2';

type BridgeInstallReason = 'missing' | 'outdated';

interface BridgeStatusResult {
    response: Response;
    data: any;
}

const getScanErrorMessage = (data: any, fallback = 'فشلت عملية المسح') => {
    if (!data) {
        return fallback;
    }

    if (data.code === 'NO_WIA_DEVICES' || data.message === 'No WIA devices found.') {
        return 'محرك الماسح يعمل، لكن Windows لا يرى أي ماسح ضوئي WIA. تأكد من توصيل الجهاز وتثبيت تعريف WIA الخاص به.';
    }

    return data.message || data.error || fallback;
};

export function ScannerDialog({ open, onOpenChange, onCapture }: ScannerDialogProps) {
    const [mode, setMode] = useState<'select' | 'camera' | 'hardware' | 'bridge-missing'>('select');
    const [bridgeInstallReason, setBridgeInstallReason] = useState<BridgeInstallReason>('missing');
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [cameraReady, setCameraReady] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);

    const startCamera = async () => {
        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                toast.error('المتصفح لا يدعم تشغيل الكاميرا.');
                return;
            }

            setCapturedImage(null);
            setCameraReady(false);
            setMode('camera');

            let mediaStream: MediaStream;
            try {
                mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
                    audio: false,
                });
            } catch (constraintError: any) {
                if (!['OverconstrainedError', 'ConstraintNotSatisfiedError'].includes(constraintError?.name)) {
                    throw constraintError;
                }

                mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            }

            setStream(mediaStream);
        } catch (err) {
            setMode('select');
            setCameraReady(false);
            toast.error('تعذر الوصول إلى الكاميرا. يرجى التأكد من إعطاء الصلاحيات اللازمة.');
        }
    };

    const stopCamera = useCallback(() => {
        const video = videoRef.current;
        if (video) {
            video.pause();
            video.srcObject = null;
        }

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setCameraReady(false);
    }, [stream]);

    useEffect(() => {
        const video = videoRef.current;
        if (mode !== 'camera' || !stream || !video) {
            return;
        }

        let cancelled = false;
        video.srcObject = stream;

        const playVideo = async () => {
            try {
                await video.play();
                if (!cancelled && video.readyState >= video.HAVE_CURRENT_DATA) {
                    setCameraReady(true);
                }
            } catch (error) {
                if (!cancelled) {
                    setCameraReady(false);
                    toast.error('تعذر عرض بث الكاميرا. حاول إغلاقها وفتحها مرة أخرى.');
                }
            }
        };

        playVideo();

        return () => {
            cancelled = true;
            if (video.srcObject === stream) {
                video.srcObject = null;
            }
        };
    }, [mode, stream]);

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            if (!cameraReady || video.videoWidth === 0 || video.videoHeight === 0) {
                toast.error('انتظر حتى تظهر صورة الكاميرا أولاً.');
                return;
            }

            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
                setCapturedImage(dataUrl);
                stopCamera();
            }
        }
    };

    const handleConfirm = async () => {
        if (capturedImage) {
            try {
                const res = await fetch(capturedImage);
                const blob = await res.blob();

                let processedBlob = blob;
                // If blob is larger than 2MB, try to compress it more
                if (blob.size > 2 * 1024 * 1024) {
                    toast.info('جاري ضغط الصورة لتقليل المساحة...');
                    const compressedDataUrl = await compressImage(capturedImage, 0.7);
                    const compressedRes = await fetch(compressedDataUrl);
                    processedBlob = await compressedRes.blob();
                }

                const file = new File([processedBlob], `scan_${Date.now()}.jpg`, { type: 'image/jpeg' });
                onCapture(file);
                onOpenChange(false);
                reset();
            } catch (err) {
                toast.error('حدث خطأ أثناء معالجة الصورة');
            }
        }
    };

    const compressImage = (dataUrl: string, quality: number): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Max dimension 2000px
                const MAX_DIM = 2000;
                if (width > MAX_DIM || height > MAX_DIM) {
                    if (width > height) {
                        height *= MAX_DIM / width;
                        width = MAX_DIM;
                    } else {
                        width *= MAX_DIM / height;
                        height = MAX_DIM;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = dataUrl;
        });
    };

    const reset = () => {
        stopCamera();
        setCapturedImage(null);
        setMode('select');
    };

    const waitForBridgeStatus = async (attempts: number, delayMs: number): Promise<BridgeStatusResult | null> => {
        for (let i = 0; i < attempts; i++) {
            if (delayMs > 0) {
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }

            const statusRes = await fetch(`${BRIDGE_BASE_URL}/status`).catch(() => null);
            if (statusRes && statusRes.ok) {
                const data = await statusRes.json().catch(() => null);
                return { response: statusRes, data };
            }
        }

        return null;
    };

    const isBridgeOutdated = (status: BridgeStatusResult) => {
        return status.data?.version !== REQUIRED_BRIDGE_VERSION;
    };

    const launchBridgeProtocol = () => {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = BRIDGE_PROTOCOL_URL;
        document.body.appendChild(iframe);
        setTimeout(() => iframe.remove(), 1500);
    };

    const handleHardwareScan = async () => {
        setMode('hardware');
        try {
            // 1. Check if bridge is running
            let statusRes = await waitForBridgeStatus(1, 0);

            // 2. If not running, ask the local app/server to start it and trigger the client protocol.
            if (!statusRes || !statusRes.response.ok) {
                toast.info('جاري تشغيل محرك الماسح الضوئي...');
                const isLocalApp = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
                if (isLocalApp) {
                    await axios.post('/api/scanner/start-bridge').catch(() => null);
                }
                launchBridgeProtocol();

                // The installed bridge can take a few seconds to start on first run.
                statusRes = await waitForBridgeStatus(12, 1000);
            }

            if (!statusRes || !statusRes.response.ok) {
                toast.error('محرك الماسح غير مثبت أو لم يتم تشغيله على جهاز العميل.');
                setBridgeInstallReason('missing');
                setMode('bridge-missing');
                return;
            }

            if (isBridgeOutdated(statusRes)) {
                toast.error('محرك الماسح يحتاج تحديث. قم بتثبيت النسخة الجديدة ثم أعد المحاولة.');
                setBridgeInstallReason('outdated');
                setMode('bridge-missing');
                return;
            }

            toast.info('جاري بدء عملية المسح من الجهاز...');

            // 3. Trigger scan
            const scanRes = await fetch(`${BRIDGE_BASE_URL}/scan`);
            const data = await scanRes.json().catch(() => null);

            if (data.success && data.image) {
                setCapturedImage(data.image);
                toast.success('تمت عملية المسح بنجاح');
            } else {
                throw new Error(getScanErrorMessage(data));
            }
        } catch (err: any) {
            toast.error(err.message || 'حدث خطأ أثناء الاتصال بالماسح الضوئي');
            setMode('select');
        }
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            if (!val) reset();
            onOpenChange(val);
        }}>
            <DialogContent className="!w-[calc(100vw-2rem)] !max-w-[760px] max-h-[92vh] bg-white dark:bg-slate-900 border-0 shadow-2xl p-0 overflow-hidden gap-0" dir="rtl">
                <DialogHeader className="px-5 py-4 pb-2 sm:px-6">
                    <DialogTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <Scan className="w-5 h-5 text-blue-600" />
                        مركز المسح الضوئي
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        واجهة سحب الصور من الماسح الضوئي والكاميرا
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[calc(92vh-72px)]">
                    <div className="p-4 pt-3 sm:p-5 sm:pt-4">
                        {mode === 'select' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Button
                                    variant="outline"
                                    className="h-28 sm:h-32 flex flex-col gap-3 border-2 border-dashed hover:border-blue-500 hover:bg-blue-50/50 transition-all group"
                                    onClick={startCamera}
                                >
                                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full group-hover:scale-110 transition-transform">
                                        <Camera className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="text-center">
                                        <div className="font-bold text-base">الكاميرا</div>
                                        <div className="text-xs text-slate-500">مسح سريع</div>
                                    </div>
                                </Button>

                                <Button
                                    variant="outline"
                                    className="h-28 sm:h-32 flex flex-col gap-3 border-2 border-dashed hover:border-green-500 hover:bg-green-50/50 transition-all group"
                                    onClick={handleHardwareScan}
                                >
                                    <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full group-hover:scale-110 transition-transform">
                                        <Monitor className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div className="text-center">
                                        <div className="font-bold text-base">الماسح الضوئي</div>
                                        <div className="text-xs text-slate-500">سحب مباشر</div>
                                    </div>
                                </Button>
                            </div>
                        )}

                        {mode === 'camera' && !capturedImage && (
                            <div className="relative mx-auto w-full max-w-[720px] h-[56vh] min-h-[260px] max-h-[520px] rounded-lg overflow-hidden bg-black flex items-center justify-center">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    muted
                                    playsInline
                                    onLoadedMetadata={() => videoRef.current?.play().catch(() => null)}
                                    onCanPlay={() => setCameraReady(true)}
                                    className="w-full h-full object-contain"
                                />
                                {!cameraReady && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black text-white">
                                        <RefreshCw className="w-8 h-8 animate-spin text-blue-300" />
                                        <span className="text-sm">جاري تشغيل الكاميرا...</span>
                                    </div>
                                )}
                                <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 flex justify-center gap-3 sm:gap-4">
                                    <Button
                                        size="lg"
                                        className="rounded-full w-14 h-14 sm:w-16 sm:h-16 bg-white hover:bg-slate-100 text-black shadow-xl disabled:opacity-60"
                                        onClick={capturePhoto}
                                        disabled={!cameraReady}
                                    >
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-4 border-slate-200" />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="icon"
                                        className="rounded-full w-11 h-11 sm:w-12 sm:h-12 bg-black/50 hover:bg-black/70 text-white backdrop-blur-sm"
                                        onClick={reset}
                                    >
                                        <X className="w-6 h-6" />
                                    </Button>
                                </div>
                                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 text-white bg-black/50 px-3 py-1 rounded-full text-xs backdrop-blur-sm">
                                    وجه الكاميرا نحو المستند
                                </div>
                            </div>
                        )}

                        {capturedImage && (
                            <div className="space-y-4 sm:space-y-5 animate-in fade-in zoom-in duration-300">
                                <div className="relative group">
                                    {/* Gradient Border Effect */}
                                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>

                                    <div className="relative mx-auto w-full max-w-[720px] h-[56vh] min-h-[260px] max-h-[520px] rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl">
                                        <img
                                            src={capturedImage}
                                            className="w-full h-full object-contain p-2"
                                            alt="Captured preview"
                                        />

                                        {/* Glassmorphism Badge */}
                                        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 px-3 sm:px-4 py-2 bg-white/70 dark:bg-black/50 backdrop-blur-md rounded-full border border-white/20 shadow-sm flex items-center gap-2">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">معاينة المستند</span>
                                        </div>

                                        {/* Info Overlay on Hover */}
                                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                            <p className="text-white text-xs text-center">انقر على "تأكيد واستخدام" لحفظ الصورة في النظام</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                    <Button
                                        className="flex-1 h-11 sm:h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/20 gap-3 text-base sm:text-lg font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        onClick={handleConfirm}
                                    >
                                        <Check className="w-5 h-5" />
                                        تأكيد واستخدام
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="flex-1 h-11 sm:h-12 border-2 gap-3 text-base sm:text-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                                        onClick={() => { setCapturedImage(null); if (mode === 'camera') startCamera(); else handleHardwareScan(); }}
                                    >
                                        <RefreshCw className="w-5 h-5" />
                                        إعادة المحاولة
                                    </Button>
                                </div>
                            </div>
                        )}

                        {mode === 'hardware' && (
                            <div className="flex flex-col items-center justify-center py-12 space-y-6 text-center">
                                <div className="relative">
                                    <Monitor className="w-20 h-20 text-slate-300" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200">جاري الاتصال بالماسح الضوئي...</h3>
                                    <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                                        يرجى التأكد من توصيل الماسح الضوئي بالجهاز.
                                    </p>
                                </div>
                                <Button variant="outline" onClick={reset}>إلغاء</Button>
                            </div>
                        )}

                        {mode === 'bridge-missing' && (
                            <div className="flex flex-col items-center justify-center py-10 space-y-5 text-center">
                                <div className="p-4 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300">
                                    <Monitor className="w-12 h-12" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                                        {bridgeInstallReason === 'outdated' ? 'محرك الماسح يحتاج تحديث' : 'محرك الماسح غير مثبت'}
                                    </h3>
                                    <p className="text-sm text-slate-500 max-w-sm">
                                        {bridgeInstallReason === 'outdated'
                                            ? 'ثبّت النسخة الجديدة من محرك الماسح، ثم أغلق النسخة القديمة وأعد المحاولة.'
                                            : 'حمل محرك الماسح وثبته مرة واحدة على جهاز العميل، ثم اضغط إعادة المحاولة لبدء المسح.'}
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3 w-full">
                                    <Button asChild className="flex-1 h-11 gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                                        <a href={BRIDGE_DOWNLOAD_URL}>
                                            <Download className="w-4 h-4" />
                                            تحميل محرك الماسح
                                        </a>
                                    </Button>
                                    <Button variant="outline" className="flex-1 h-11 gap-2" onClick={handleHardwareScan}>
                                        <RefreshCw className="w-4 h-4" />
                                        إعادة المحاولة
                                    </Button>
                                </div>
                                <Button variant="ghost" onClick={reset}>رجوع</Button>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <canvas ref={canvasRef} className="hidden" />
            </DialogContent>
        </Dialog>
    );
}
