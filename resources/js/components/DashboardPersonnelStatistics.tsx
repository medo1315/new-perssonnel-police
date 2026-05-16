import {
    Database,
    LogOut,
    Printer,
    ShieldCheck,
    TrendingUp,
} from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { route } from 'ziggy-js';
import { router } from '@inertiajs/react';

import { StatisticsDetailDialog } from '@/components/StatisticsDetailDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, toArabicNumerals } from '@/lib/utils';
import { type PersonnelStatistics } from '@/types';

type StatisticItem = {
    label: string;
    value: number;
    color: string;
    category: string;
};

type StatisticSlice = StatisticItem & {
    pathData: string;
    percentage: number;
};

export type DashboardPersonnelStatisticsClassNames = {
    chartCard?: string;
    detailsCard?: string;
    header?: string;
    chartTitle?: string;
    detailsTitle?: string;
    chartIconWrapper?: string;
    chartIcon?: string;
    detailsIconWrapper?: string;
    detailsIcon?: string;
    printButton?: string;
    donutTrack?: string;
    totalLabel?: string;
    totalValue?: string;
    totalUnit?: string;
    actualPresentCard?: string;
    actualPresentIconWrapper?: string;
    actualPresentIcon?: string;
    actualPresentValue?: string;
    actualPresentBadge?: string;
    outsideCard?: string;
    outsideIconWrapper?: string;
    outsideIcon?: string;
    outsideValue?: string;
    outsideBadge?: string;
    statisticCard?: string;
    statisticLabel?: string;
    statisticValue?: string;
    statisticPercentage?: string;
};

interface DashboardPersonnelStatisticsProps {
    statistics: PersonnelStatistics;
    classNames?: DashboardPersonnelStatisticsClassNames;
    useStatisticAccentColors?: boolean;
}

export function DashboardPersonnelStatistics({
    statistics,
    classNames,
    useStatisticAccentColors = false,
}: DashboardPersonnelStatisticsProps) {
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState({
        key: '',
        label: '',
    });

    const totalMissions =
        statistics.internal_mission +
        statistics.external_mission +
        statistics.peacekeeping_mission +
        statistics.daily_mission;

    const totalSecondments =
        statistics.internal_secondment +
        statistics.external_secondment +
        statistics.foreign_secondment;

    const totalOutside =
        statistics.annual_leave +
        statistics.emergency_leave +
        statistics.sick_leave +
        statistics.special_leave +
        statistics.rest +
        statistics.absent +
        statistics.hospital +
        statistics.suspension +
        totalMissions +
        totalSecondments +
        statistics.teams;

    const data: StatisticItem[] = [
        {
            label: 'اجازات دوري',
            value: statistics.annual_leave,
            color: '#f97316',
            category: 'annual_leave',
        },
        {
            label: 'اجازات طارئة',
            value: statistics.emergency_leave,
            color: '#facc15',
            category: 'emergency_leave',
        },
        {
            label: 'مرضى',
            value: statistics.sick_leave,
            color: '#ef4444',
            category: 'sick_leave',
        },
        {
            label: 'اجازات خاصة',
            value: statistics.special_leave,
            color: '#a855f7',
            category: 'special_leave',
        },

        {
            label: 'راحات',
            value: statistics.rest,
            color: '#6366f1',
            category: 'rest',
        },
        {
            label: 'غياب',
            value: statistics.absent,
            color: '#1f2937',
            category: 'absent',
        },
        {
            label: 'مستشفى',
            value: statistics.hospital,
            color: '#ec4899',
            category: 'hospital',
        },
        {
            label: 'ايقاف',
            value: statistics.suspension,
            color: '#78350f',
            category: 'suspension',
        },
        {
            label: 'مأمورية يومية',
            value: statistics.daily_mission,
            color: '#06b6d4',
            category: 'daily_mission',
        },
        {
            label: 'مأمورية داخلية',
            value: statistics.internal_mission,
            color: '#0d9488',
            category: 'internal_mission',
        },
        {
            label: 'مأمورية خارجية',
            value: statistics.external_mission,
            color: '#14b8a6',
            category: 'external_mission',
        },
        {
            label: 'مأمورية حفظ السلام',
            value: statistics.peacekeeping_mission,
            color: '#2dd4bf',
            category: 'peacekeeping_mission',
        },
        {
            label: 'انتداب',
            value: totalSecondments,
            color: '#2563eb',
            category: 'internal_secondment',
        },
        {
            label: 'فرق',
            value: statistics.teams,
            color: '#84cc16',
            category: 'teams',
        },
        {
            label: 'الموجود فعلي',
            value: statistics.actual_present,
            color: '#22c55e',
            category: 'actual_present',
        },
    ];

    const total = statistics.total;
    const size = 500;
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = 190;
    const innerRadius = 130;
    const formatPercentage = (value: number) =>
        total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';

    let currentAngle = -90;

    const slices: StatisticSlice[] = data.map((item) => {
        const percentage = total > 0 ? (item.value / total) * 100 : 0;
        const angle = (percentage / 100) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;

        const startRad = (startAngle * Math.PI) / 180;
        const endRad = (endAngle * Math.PI) / 180;

        const x1 = centerX + radius * Math.cos(startRad);
        const y1 = centerY + radius * Math.sin(startRad);
        const x2 = centerX + radius * Math.cos(endRad);
        const y2 = centerY + radius * Math.sin(endRad);

        const ix1 = centerX + innerRadius * Math.cos(startRad);
        const iy1 = centerY + innerRadius * Math.sin(startRad);
        const ix2 = centerX + innerRadius * Math.cos(endRad);
        const iy2 = centerY + innerRadius * Math.sin(endRad);

        const largeArc = angle > 180 ? 1 : 0;
        const pathData =
            item.value > 0
                ? [
                    `M ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
                    `L ${ix2} ${iy2}`,
                    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix1} ${iy1}`,
                    'Z',
                ].join(' ')
                : '';

        currentAngle = endAngle;

        return { ...item, pathData, percentage };
    });

    const actualPresent = data.find((item) => item.label === 'الموجود فعلي');
    const otherCategories = data.filter(
        (item) => item.label !== 'الموجود فعلي',
    );

    const handleCategoryClick = (key: string, label: string) => {
        if (label === 'مأمورية' || label.includes('مأمورية')) {
            let tab = 'daily';
            if (label.includes('داخلية')) tab = 'internal';
            else if (label.includes('خارجية')) tab = 'external';
            else if (label.includes('حفظ السلام')) tab = 'peacekeeping';
            
            router.visit(route('missions.index') + `?tab=${tab}`);
            return;
        }
        if (label === 'انتداب') {
            router.visit(route('secondments.index'));
            return;
        }
        if (label === 'مستشفى') {
            router.visit(route('hospitals.index'));
            return;
        }
        if (key.includes('leave')) {
            router.visit(route('vacations.index'));
            return;
        }
        setSelectedCategory({ key, label });
        setDetailDialogOpen(true);
    };

    const toRgba = (hex: string, alpha: number) => {
        const normalizedHex = hex.replace('#', '');
        const safeHex =
            normalizedHex.length === 3
                ? normalizedHex
                    .split('')
                    .map((char) => `${char}${char}`)
                    .join('')
                : normalizedHex;

        const value = Number.parseInt(safeHex, 16);

        if (Number.isNaN(value)) {
            return hex;
        }

        const red = (value >> 16) & 255;
        const green = (value >> 8) & 255;
        const blue = value & 255;

        return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
    };

    const getStatisticCardStyle = (color: string): CSSProperties | undefined =>
        useStatisticAccentColors
            ? {
                borderColor: toRgba(color, 0.28),
                borderRightColor: color,
                borderRightWidth: 3,
                background: `linear-gradient(180deg, ${toRgba(color, 0.12)} 0%, rgba(255, 255, 255, 0.98) 100%)`,
                boxShadow: `0 18px 36px -30px ${toRgba(color, 0.45)}`,
            }
            : undefined;

    const getStatisticLabelStyle = (color: string): CSSProperties | undefined =>
        useStatisticAccentColors ? { color: toRgba(color, 0.92) } : undefined;

    const getStatisticValueStyle = (color: string): CSSProperties | undefined =>
        useStatisticAccentColors ? { color } : undefined;

    const getStatisticPercentageStyle = (
        color: string,
    ): CSSProperties | undefined =>
        useStatisticAccentColors ? { color: toRgba(color, 0.72) } : undefined;

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-5 md:gap-6">
                <Card
                    className={cn(
                        'border-2 bg-white shadow-lg md:col-span-2 dark:bg-slate-800',
                        classNames?.chartCard,
                    )}
                >
                    <CardHeader
                        className={cn(
                            'border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800',
                            classNames?.header,
                        )}
                    >
                        <CardTitle
                            className={cn(
                                'flex w-full items-center justify-between text-slate-800 dark:text-slate-100',
                                classNames?.chartTitle,
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <span className={cn(classNames?.chartIconWrapper)}>
                                    <TrendingUp
                                        className={cn(
                                            'h-6 w-6 text-blue-600 dark:text-blue-400',
                                            classNames?.chartIcon,
                                        )}
                                    />
                                </span>
                                التوزيع البياني
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className={cn(
                                    'h-8 gap-2 border-slate-200 text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                                    classNames?.printButton,
                                )}
                                onClick={() => {
                                    window.location.href = route(
                                        'dashboard.distribution.report',
                                    );
                                }}
                            >
                                <Printer className="h-3.5 w-3.5" />
                                <span>طباعة</span>
                            </Button>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex min-h-[400px] items-center justify-center p-6">
                        <div className="group relative aspect-square w-full max-w-[350px]">
                            <svg
                                viewBox={`0 0 ${size} ${size}`}
                                className="h-full w-full drop-shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]"
                            >
                                <circle
                                    cx={centerX}
                                    cy={centerY}
                                    r={radius}
                                    fill="none"
                                    strokeWidth={radius - innerRadius}
                                    className={cn(
                                        'stroke-slate-100 dark:stroke-slate-800',
                                        classNames?.donutTrack,
                                    )}
                                />
                                {slices.map(
                                    (slice, index) =>
                                        slice.value > 0 && (
                                            <path
                                                key={index}
                                                d={slice.pathData}
                                                fill={slice.color}
                                                className="cursor-pointer stroke-[4] transition-all duration-700 hover:stroke-white hover:opacity-90 dark:hover:stroke-slate-900"
                                                onClick={() =>
                                                    handleCategoryClick(
                                                        slice.category,
                                                        slice.label,
                                                    )
                                                }
                                            >
                                                <title>{`${slice.label}: ${toArabicNumerals(slice.value)}`}</title>
                                            </path>
                                        ),
                                )}
                            </svg>

                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <span
                                    className={cn(
                                        'text-sm font-bold text-slate-400 dark:text-slate-500',
                                        classNames?.totalLabel,
                                    )}
                                >
                                    إجمالي القوة
                                </span>
                                <span
                                    className={cn(
                                        'my-2 text-5xl leading-none font-black text-blue-600 dark:text-blue-500',
                                        classNames?.totalValue,
                                    )}
                                >
                                    {toArabicNumerals(total)}
                                </span>
                                <span
                                    className={cn(
                                        'text-xs text-slate-400 dark:text-slate-500',
                                        classNames?.totalUnit,
                                    )}
                                >
                                    فرد
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className={cn(
                        'border-2 bg-white shadow-lg md:col-span-3 dark:bg-slate-800',
                        classNames?.detailsCard,
                    )}
                >
                    <CardHeader
                        className={cn(
                            'border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800',
                            classNames?.header,
                        )}
                    >
                        <CardTitle
                            className={cn(
                                'flex items-center gap-3 text-slate-800 dark:text-slate-100',
                                classNames?.detailsTitle,
                            )}
                        >
                            <span className={cn(classNames?.detailsIconWrapper)}>
                                <Database
                                    className={cn(
                                        'h-6 w-6 text-green-600 dark:text-green-400',
                                        classNames?.detailsIcon,
                                    )}
                                />
                            </span>
                            تفاصيل القوة
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        {actualPresent && (
                            <div
                                className={cn(
                                    'group/active mb-4 flex cursor-pointer items-center justify-between rounded-2xl border-r-4 border-green-500 bg-gradient-to-l from-green-50 to-white p-4 shadow-sm transition-all hover:shadow-md dark:from-green-900/20 dark:to-slate-800',
                                    classNames?.actualPresentCard,
                                )}
                                onClick={() =>
                                    handleCategoryClick(
                                        actualPresent.category,
                                        actualPresent.label,
                                    )
                                }
                            >
                                <div className="flex items-center gap-4">
                                    <div
                                        className={cn(
                                            'rounded-full bg-green-100 p-3 text-green-600 transition-transform group-hover/active:scale-110 dark:bg-green-900/30 dark:text-green-400',
                                            classNames?.actualPresentIconWrapper,
                                        )}
                                    >
                                        <ShieldCheck
                                            className={cn(
                                                'h-8 w-8',
                                                classNames?.actualPresentIcon,
                                            )}
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                                            {actualPresent.label}
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            القوة الحالية المتواجدة بالعمل
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span
                                        className={cn(
                                            'text-3xl leading-none font-black text-green-600 dark:text-green-400',
                                            classNames?.actualPresentValue,
                                        )}
                                    >
                                        {toArabicNumerals(actualPresent.value)}
                                    </span>
                                    <span
                                        className={cn(
                                            'mt-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-600/80 dark:bg-green-900/30 dark:text-green-400',
                                            classNames?.actualPresentBadge,
                                        )}
                                    >
                                        {toArabicNumerals(
                                            formatPercentage(
                                                actualPresent.value,
                                            ),
                                        )}
                                        ٪
                                    </span>
                                </div>
                            </div>
                        )}

                        <div
                            className={cn(
                                'group/outside mb-6 flex items-center justify-between rounded-2xl border-r-4 border-cyan-500 bg-gradient-to-l from-cyan-50 to-white p-4 shadow-sm transition-all hover:shadow-md dark:from-cyan-900/20 dark:to-slate-800',
                                classNames?.outsideCard,
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className={cn(
                                        'rounded-full bg-cyan-100 p-3 text-cyan-600 transition-transform group-hover/outside:scale-110 dark:bg-cyan-900/30 dark:text-cyan-400',
                                        classNames?.outsideIconWrapper,
                                    )}
                                >
                                    <LogOut
                                        className={cn(
                                            'h-8 w-8',
                                            classNames?.outsideIcon,
                                        )}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                                        إجمالي الخارج
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        إجمالي القوة خارج العمل
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span
                                    className={cn(
                                        'text-3xl leading-none font-black text-cyan-600 dark:text-cyan-400',
                                        classNames?.outsideValue,
                                    )}
                                >
                                    {toArabicNumerals(totalOutside)}
                                </span>
                                <span
                                    className={cn(
                                        'mt-1 rounded-full bg-cyan-100 px-2 py-0.5 text-xs font-bold text-cyan-600/80 dark:bg-cyan-900/30 dark:text-cyan-400',
                                        classNames?.outsideBadge,
                                    )}
                                >
                                    {toArabicNumerals(
                                        formatPercentage(totalOutside),
                                    )}
                                    ٪
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                            {otherCategories.map((item, index) => (
                                <div
                                    key={index}
                                    onClick={() =>
                                        handleCategoryClick(
                                            item.category,
                                            item.label,
                                        )
                                    }
                                    className={cn(
                                        'group/item flex cursor-pointer flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-all hover:scale-[1.02] hover:bg-white hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-700',
                                        classNames?.statisticCard,
                                    )}
                                    style={getStatisticCardStyle(item.color)}
                                >
                                    <div className="mb-2 flex w-full items-center justify-center gap-2">
                                        <div
                                            className="h-2 w-2 flex-shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: item.color,
                                            }}
                                        />
                                        <span
                                            className={cn(
                                                'max-w-[80%] truncate text-[11px] font-bold text-slate-600 sm:text-xs dark:text-slate-300',
                                                classNames?.statisticLabel,
                                            )}
                                            style={getStatisticLabelStyle(
                                                item.color,
                                            )}
                                        >
                                            {item.label}
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span
                                            className={cn(
                                                'mb-1 text-xl leading-none font-black text-slate-700 sm:text-2xl dark:text-slate-200',
                                                classNames?.statisticValue,
                                            )}
                                            style={getStatisticValueStyle(
                                                item.color,
                                            )}
                                        >
                                            {toArabicNumerals(item.value)}
                                        </span>
                                        <span
                                            className={cn(
                                                'text-[10px] font-medium text-slate-400 dark:text-slate-500',
                                                classNames?.statisticPercentage,
                                            )}
                                            style={getStatisticPercentageStyle(
                                                item.color,
                                            )}
                                        >
                                            {toArabicNumerals(
                                                formatPercentage(item.value),
                                            )}
                                            ٪
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <StatisticsDetailDialog
                isOpen={detailDialogOpen}
                onClose={() => setDetailDialogOpen(false)}
                category={selectedCategory.key}
                label={selectedCategory.label}
            />
        </>
    );
}
