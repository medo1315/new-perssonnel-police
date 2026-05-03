import { Button } from '@/components/ui/button';
import { cn, toArabicNumerals } from '@/lib/utils';
import { Loader2, X } from 'lucide-react';
import type { ReactNode } from 'react';

export interface BulkActionConfig {
    key: string;
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    disabled?: boolean;
    variant?: 'default' | 'secondary' | 'outline' | 'destructive';
    className?: string;
}

interface BulkActionsBarProps {
    selectedCount: number;
    actions: BulkActionConfig[];
    onClear: () => void;
    onSelectAll?: () => void;
    selectAllLabel?: string;
    selectAllLoading?: boolean;
    className?: string;
}

export function BulkActionsBar({
    selectedCount,
    actions,
    onClear,
    onSelectAll,
    selectAllLabel = 'تحديد كل النتائج المطابقة',
    selectAllLoading = false,
    className,
}: BulkActionsBarProps) {
    if (selectedCount <= 0) return null;

    return (
        <div
            dir="rtl"
            className={cn(
                'sticky bottom-4 z-30 mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-2xl border border-blue-100 bg-white/95 p-3 shadow-2xl shadow-slate-900/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
        >
            <div className="flex flex-wrap items-center gap-2">
                <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                    تم تحديد {toArabicNumerals(selectedCount)} سجل
                </div>
                {onSelectAll && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onSelectAll}
                        disabled={selectAllLoading}
                        className="gap-2 rounded-xl font-bold"
                    >
                        {selectAllLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                        {selectAllLabel}
                    </Button>
                )}
                <Button type="button" variant="ghost" size="sm" onClick={onClear} className="gap-2 rounded-xl font-bold text-slate-500">
                    <X className="h-4 w-4" />
                    إلغاء التحديد
                </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {actions.map((action) => (
                    <Button
                        key={action.key}
                        type="button"
                        variant={action.variant || 'default'}
                        size="sm"
                        onClick={action.onClick}
                        disabled={action.disabled}
                        className={cn('gap-2 rounded-xl font-bold', action.className)}
                    >
                        {action.icon}
                        {action.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
