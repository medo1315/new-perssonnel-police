import { Loader2 } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';

// =========================================================
// الألوان المشتركة لكروت الإحصائيات
// =========================================================
export const STAT_COLOR_MAP: Record<string, { bg: string; shadow: string }> = {
    red:     { bg: 'bg-gradient-to-br from-red-500 to-red-600 text-white border-red-600/50 dark:from-red-700 dark:to-red-800 dark:border-red-700/50',       shadow: 'shadow-red-500/20' },
    amber:   { bg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-600/50 dark:from-amber-700 dark:to-amber-800 dark:border-amber-700/50',   shadow: 'shadow-amber-500/20' },
    orange:  { bg: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-600/50 dark:from-orange-700 dark:to-orange-800 dark:border-orange-700/50', shadow: 'shadow-orange-500/20' },
    blue:    { bg: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-600/50 dark:from-blue-700 dark:to-blue-800 dark:border-blue-700/50',     shadow: 'shadow-blue-500/20' },
    emerald: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-600/50 dark:from-emerald-700 dark:to-emerald-800 dark:border-emerald-700/50', shadow: 'shadow-emerald-500/20' },
    teal:    { bg: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-600/50 dark:from-teal-700 dark:to-teal-800 dark:border-teal-700/50',     shadow: 'shadow-teal-500/20' },
    cyan:    { bg: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-600/50 dark:from-cyan-700 dark:to-cyan-800 dark:border-cyan-700/50',     shadow: 'shadow-cyan-500/20' },
    indigo:  { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-indigo-600/50 dark:from-indigo-700 dark:to-indigo-800 dark:border-indigo-700/50', shadow: 'shadow-indigo-500/20' },
    violet:  { bg: 'bg-gradient-to-br from-violet-500 to-violet-600 text-white border-violet-600/50 dark:from-violet-700 dark:to-violet-800 dark:border-violet-700/50', shadow: 'shadow-violet-500/20' },
    fuchsia: { bg: 'bg-gradient-to-br from-fuchsia-500 to-fuchsia-600 text-white border-fuchsia-600/50 dark:from-fuchsia-700 dark:to-fuchsia-800 dark:border-fuchsia-700/50', shadow: 'shadow-fuchsia-500/20' },
    purple:  { bg: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-600/50 dark:from-purple-700 dark:to-purple-800 dark:border-purple-700/50', shadow: 'shadow-purple-500/20' },
    rose:    { bg: 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-rose-600/50 dark:from-rose-700 dark:to-rose-800 dark:border-rose-700/50',     shadow: 'shadow-rose-500/20' },
    slate:   { bg: 'bg-gradient-to-br from-slate-500 to-slate-600 text-white border-slate-600/50 dark:from-slate-700 dark:to-slate-800 dark:border-slate-700/50',   shadow: 'shadow-slate-500/20' },
};

// =========================================================
// Types
// =========================================================
export interface StatItem {
    label: string;
    count: number;
    color: string;
    ledger_id?: string;
}

export interface StatsData {
    total: number;
    stats: StatItem[];
}

interface PersonnelStatsBadgesProps {
    /** بيانات الإحصائيات القادمة من السيرفر */
    stats: StatsData | null;
    /** حالة التحميل */
    loadingStats: boolean;
    /** الـ ledger الحالي المفتوح (للـ highlight) - اختياري */
    activeLedgerId?: string | null;
    /** الفلتر النصي الحالي للحالة (للـ highlight) */
    statusFilter: string;
    /**
     * callback لما المستخدم يضغط على كارت فيه ledger_id
     * كل صفحة بتمرر اللوجيك بتاعها هنا
     */
    onLedgerClick: (ledgerId: string, label: string) => void;
    /**
     * callback لما المستخدم يضغط على كارت عادي (بدون ledger_id)
     * كل صفحة بتمرر اللوجيك بتاعها هنا
     */
    onStatusClick: (label: string) => void;
    /**
     * هل نعرض كارت الأجازات المجمّع؟
     * true بالـ default — RankPersonnel مثلاً بتضع false لأنه ما عندوش
     */
    groupVacations?: boolean;
}

// =========================================================
// الكومبوننت
// =========================================================
export default function PersonnelStatsBadges({
    stats,
    loadingStats,
    activeLedgerId,
    statusFilter,
    onLedgerClick,
    onStatusClick,
    groupVacations = true,
}: PersonnelStatsBadgesProps) {
    if (!stats || stats.stats.length === 0) return null;

    // فصل أجازات عن باقي الإحصاءات لو groupVacations مفعّل
    const vacationStats = groupVacations
        ? stats.stats.filter(s => s.ledger_id === 'vacations' || s.label.includes('أجازة'))
        : [];
    const regularStats = groupVacations
        ? stats.stats.filter(s => s.ledger_id !== 'vacations' && !s.label.includes('أجازة'))
        : stats.stats;
    const totalVacations = vacationStats.reduce((acc, s) => acc + s.count, 0);

    return (
        <div className="space-y-4 font-sans">
            {/* ── العنوان ── */}
            <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                    <div className="w-1 h-5 rounded-full bg-gradient-to-b from-blue-500 to-blue-600" />
                    <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">
                        إحصائية الأفراد المعروضين
                    </h3>
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-lg font-bold tabular-nums border border-blue-200 dark:border-blue-700 shadow-sm">
                        {toArabicNumerals(stats.total)}
                    </span>
                </div>
                {loadingStats && (
                    <div className="flex items-center gap-1.5 text-blue-500">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="text-[10px] font-medium">جاري التحديث</span>
                    </div>
                )}
            </div>

            {/* ── الكروت ── */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">

                {/* الإحصاءات العادية */}
                {regularStats.map((stat, idx) => {
                    const colors = STAT_COLOR_MAP[stat.color] || STAT_COLOR_MAP.slate;
                    const isSelected =
                        (stat.ledger_id && activeLedgerId === stat.ledger_id) ||
                        statusFilter === stat.label;

                    return (
                        <div
                            key={idx}
                            onClick={() => {
                                if (stat.ledger_id) {
                                    onLedgerClick(stat.ledger_id, stat.label);
                                } else {
                                    onStatusClick(stat.label);
                                }
                            }}
                            className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer
                                ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200
                                ${isSelected
                                    ? 'ring-2 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-[1.04] shadow-lg'
                                    : 'hover:scale-[1.03] hover:shadow-lg'
                                } active:scale-[0.98]`}
                        >
                            {/* نقطة تحديد */}
                            {isSelected && (
                                <div className="absolute top-1 left-1">
                                    <span className="flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                    </span>
                                </div>
                            )}
                            <span className="font-bold text-lg whitespace-nowrap">{stat.label}</span>
                            <span className="text-3xl font-bold bg-white/30 backdrop-blur-md px-3.5 py-1 rounded-xl border border-white/30 shadow-inner min-w-[3rem] text-center tabular-nums leading-tight">
                                {toArabicNumerals(stat.count)}
                            </span>
                        </div>
                    );
                })}

                {/* كارت الأجازات المجمّع */}
                {groupVacations && vacationStats.length > 0 && (() => {
                    const colors = STAT_COLOR_MAP.orange;
                    const isSelected = activeLedgerId === 'vacations' || statusFilter === 'أجازة';
                    return (
                        <div
                            onClick={() => onLedgerClick('vacations', 'أجازة')}
                            className={`relative flex justify-between items-center p-3 rounded-xl border cursor-pointer
                                ${colors.bg} shadow-md ${colors.shadow} transition-all duration-200
                                ${isSelected
                                    ? 'ring-2 ring-offset-2 ring-blue-400 dark:ring-blue-500 scale-[1.04] shadow-lg'
                                    : 'hover:scale-[1.03] hover:shadow-lg'
                                } active:scale-[0.98]`}
                        >
                            {isSelected && (
                                <div className="absolute top-1 left-1">
                                    <span className="flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-sm" />
                                    </span>
                                </div>
                            )}
                            <span className="font-bold text-lg whitespace-nowrap">الأجازات</span>
                            <span className="text-3xl font-bold bg-white/30 backdrop-blur-md px-3.5 py-1 rounded-xl border border-white/30 shadow-inner min-w-[3rem] text-center tabular-nums leading-tight">
                                {toArabicNumerals(totalVacations)}
                            </span>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}
