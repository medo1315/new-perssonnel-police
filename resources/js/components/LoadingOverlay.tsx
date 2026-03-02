import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

export function LoadingOverlay() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let timeout: any;

        const start = () => {
            // Delay showing the loader slightly to avoid flickering on very fast connections
            timeout = setTimeout(() => setLoading(true), 150);
        };

        const finish = () => {
            clearTimeout(timeout);
            setLoading(false);
        };

        const removeStartListener = router.on('start', start);
        const removeFinishListener = router.on('finish', finish);
        const removeErrorListener = router.on('error', finish);

        return () => {
            clearTimeout(timeout);
            removeStartListener();
            removeFinishListener();
            removeErrorListener();
        };
    }, []);

    if (!loading) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] transition-all duration-300">
            <div className="flex flex-col items-center gap-4 p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 min-w-[220px] animate-in fade-in zoom-in duration-300">
                <div className="relative">
                    <Loader2 className="w-12 h-12 text-blue-600 dark:text-blue-400 animate-spin" />
                    <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-blue-100 dark:border-blue-900/30 -z-10" />
                </div>
                <span className="text-xl font-bold text-blue-600 dark:text-blue-400 font-cairo">جاري التحميل...</span>
            </div>
        </div>
    );
}
