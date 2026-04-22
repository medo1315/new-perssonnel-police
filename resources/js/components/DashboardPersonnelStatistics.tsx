import {
    Database,
    LogOut,
    Printer,
    ShieldCheck,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';

import { StatisticsDetailDialog } from '@/components/StatisticsDetailDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toArabicNumerals } from '@/lib/utils';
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

interface DashboardPersonnelStatisticsProps {
    statistics: PersonnelStatistics;
}

export function DashboardPersonnelStatistics({
    statistics,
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
        (statistics.daily_mission || 0);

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
            label: 'مأمورية',
            value: totalMissions,
            color: '#06b6d4',
            category: 'internal_mission',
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
        setSelectedCategory({ key, label });
        setDetailDialogOpen(true);
    };

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-5 md:gap-6">
                <Card className="border-2 bg-white shadow-lg md:col-span-2 dark:bg-slate-800">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                        <CardTitle className="flex w-full items-center justify-between text-slate-800 dark:text-slate-100">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                التوزيع البياني
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-2 border-slate-200 text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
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
                                    stroke="#f1f5f9"
                                    strokeWidth={radius - innerRadius}
                                    className="dark:stroke-slate-800"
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
                                <span className="text-sm font-bold text-slate-400 dark:text-slate-500">
                                    إجمالي القوة
                                </span>
                                <span className="my-2 text-5xl leading-none font-black text-blue-600 dark:text-blue-500">
                                    {toArabicNumerals(total)}
                                </span>
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                    فرد
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 bg-white shadow-lg md:col-span-3 dark:bg-slate-800">
                    <CardHeader className="border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                        <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                            <Database className="h-6 w-6 text-green-600 dark:text-green-400" />
                            تفاصيل القوة
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        {actualPresent && (
                            <div
                                className="group/active mb-4 flex cursor-pointer items-center justify-between rounded-2xl border-r-4 border-green-500 bg-gradient-to-l from-green-50 to-white p-4 shadow-sm transition-all hover:shadow-md dark:from-green-900/20 dark:to-slate-800"
                                onClick={() =>
                                    handleCategoryClick(
                                        actualPresent.category,
                                        actualPresent.label,
                                    )
                                }
                            >
                                <div className="flex items-center gap-4">
                                    <div className="rounded-full bg-green-100 p-3 text-green-600 transition-transform group-hover/active:scale-110 dark:bg-green-900/30 dark:text-green-400">
                                        <ShieldCheck className="h-8 w-8" />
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
                                    <span className="text-3xl leading-none font-black text-green-600 dark:text-green-400">
                                        {toArabicNumerals(actualPresent.value)}
                                    </span>
                                    <span className="mt-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-600/80 dark:bg-green-900/30 dark:text-green-400">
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

                        <div className="group/outside mb-6 flex items-center justify-between rounded-2xl border-r-4 border-cyan-500 bg-gradient-to-l from-cyan-50 to-white p-4 shadow-sm transition-all hover:shadow-md dark:from-cyan-900/20 dark:to-slate-800">
                            <div className="flex items-center gap-4">
                                <div className="rounded-full bg-cyan-100 p-3 text-cyan-600 transition-transform group-hover/outside:scale-110 dark:bg-cyan-900/30 dark:text-cyan-400">
                                    <LogOut className="h-8 w-8" />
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
                                <span className="text-3xl leading-none font-black text-cyan-600 dark:text-cyan-400">
                                    {toArabicNumerals(totalOutside)}
                                </span>
                                <span className="mt-1 rounded-full bg-cyan-100 px-2 py-0.5 text-xs font-bold text-cyan-600/80 dark:bg-cyan-900/30 dark:text-cyan-400">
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
                                    className="group/item flex cursor-pointer flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-all hover:scale-[1.02] hover:bg-white hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-700"
                                >
                                    <div className="mb-2 flex w-full items-center justify-center gap-2">
                                        <div
                                            className="h-2 w-2 flex-shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: item.color,
                                            }}
                                        />
                                        <span className="max-w-[80%] truncate text-[11px] font-bold text-slate-600 sm:text-xs dark:text-slate-300">
                                            {item.label}
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="mb-1 text-xl leading-none font-black text-slate-700 sm:text-2xl dark:text-slate-200">
                                            {toArabicNumerals(item.value)}
                                        </span>
                                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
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
