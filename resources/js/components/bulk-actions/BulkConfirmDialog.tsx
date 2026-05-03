import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2 } from 'lucide-react';

interface BulkConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
    processing?: boolean;
    destructive?: boolean;
}

export function BulkConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel,
    onConfirm,
    processing = false,
    destructive = false,
}: BulkConfirmDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent dir="rtl" className="max-w-md rounded-3xl border-0 shadow-2xl">
                <AlertDialogHeader className="text-right">
                    <AlertDialogTitle className="text-2xl font-black text-slate-800 dark:text-slate-100">{title}</AlertDialogTitle>
                    <AlertDialogDescription className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row-reverse gap-4 pt-6">
                    <AlertDialogAction
                        onClick={(event) => {
                            event.preventDefault();
                            if (!processing) onConfirm();
                        }}
                        className={
                            destructive
                                ? 'h-12 rounded-2xl bg-red-600 px-8 font-bold text-white shadow-lg shadow-red-500/20 hover:bg-red-700'
                                : 'h-12 rounded-2xl bg-slate-700 px-8 font-bold text-white shadow-lg shadow-slate-500/20 hover:bg-slate-800'
                        }
                    >
                        {processing && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                        {confirmLabel}
                    </AlertDialogAction>
                    <AlertDialogCancel disabled={processing} className="h-12 rounded-2xl px-8 font-bold">
                        تراجع
                    </AlertDialogCancel>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
