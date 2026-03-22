import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from 'react';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Button } from '@/components/ui/button';
import {
  Users,
  Car,
  Calendar,
  ClipboardList,
  TrendingUp,
  AlertCircle,
  Database,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Printer,
  AlertTriangle,
  ShieldAlert,
  Banknote,
  MessageSquareWarning,
  Building2,
  Gavel,
  Activity,
  Stethoscope,
  Award,
} from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { type SharedData, type PersonnelStatistics } from '@/types';
import { route } from 'ziggy-js';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';

import { StatisticsDetailDialog } from '@/components/StatisticsDetailDialog';

// مكون الدونت الاحترافي - حجم أكبر مع وسيلة إيضاح جانبية
interface DonutChartProps {
  statistics: PersonnelStatistics;
  onCategoryClick: (category: string, label: string) => void;
}

function DonutChart({ statistics, onCategoryClick }: DonutChartProps) {
  const [isRestDialogOpen, setIsRestDialogOpen] = useState(false);
  const [restCount, setRestCount] = useState(statistics.rest);

  // Update restCount if statistics changes from props
  useEffect(() => {
    setRestCount(statistics.rest);
  }, [statistics.rest]);

  const handleUpdateRest = () => {
    // Use local date string YYYY-MM-DD
    const today = new Date();
    const localDate = today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0');

    router.post(route('dashboard.daily-statistic.store'), {
      date: localDate,
      type: 'rest',
      value: restCount
    }, {
      onSuccess: () => setIsRestDialogOpen(false),
      preserveScroll: true
    });
  };

  const totalMissions = statistics.internal_mission + statistics.external_mission + statistics.peacekeeping_mission + (statistics.daily_mission || 0);
  const totalSecondments = statistics.internal_secondment + statistics.external_secondment + statistics.foreign_secondment;

  const totalOutside = statistics.annual_leave +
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

  const data = [
    { label: 'اجازات دوري', value: statistics.annual_leave, color: '#f97316', category: 'annual_leave' },
    { label: 'اجازات طارئة', value: statistics.emergency_leave, color: '#facc15', category: 'emergency_leave' },
    { label: 'مرضى', value: statistics.sick_leave, color: '#ef4444', category: 'sick_leave' },
    { label: 'اجازات خاصة', value: statistics.special_leave, color: '#a855f7', category: 'special_leave' },
    { label: 'راحات', value: statistics.rest, color: '#6366f1', onEdit: () => setIsRestDialogOpen(true), category: 'rest' },
    { label: 'غياب', value: statistics.absent, color: '#1f2937', category: 'absent' },
    { label: 'مستشفى', value: statistics.hospital, color: '#ec4899', category: 'hospital' },
    { label: 'ايقاف', value: statistics.suspension, color: '#78350f', category: 'suspension' },
    { label: 'مأمورية', value: totalMissions, color: '#06b6d4', category: 'internal_mission' }, // Assuming we show combined for missions
    { label: 'انتداب', value: totalSecondments, color: '#2563eb', category: 'internal_secondment' },
    { label: 'فرق', value: statistics.teams, color: '#84cc16', category: 'teams' },
    { label: 'الموجود فعلي', value: statistics.actual_present, color: '#22c55e', category: 'actual_present' },
  ];

  const total = statistics.total;
  const size = 500;
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = 190;
  const innerRadius = 130;

  let currentAngle = -90;

  const slices = data.map((item: any) => {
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

    const pathData = item.value > 0 ? [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix1} ${iy1}`,
      'Z'
    ].join(' ') : '';

    currentAngle = endAngle;

    return { ...item, pathData, percentage };
  });

  const actualPresent = data.find(item => item.label === 'الموجود فعلي');
  const otherCategories = data.filter(item => item.label !== 'الموجود فعلي');

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 sm:gap-5 md:gap-6">
      {/* كارت الرسم البياني - يأخذ مساحة 2 من 5 */}
      <Card className="md:col-span-2 border-2 shadow-lg bg-white dark:bg-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
          <CardTitle className="flex items-center justify-between w-full text-slate-800 dark:text-slate-100">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              التوزيع البياني
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-xs h-8 border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              onClick={() => window.location.href = route('dashboard.distribution.report')}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="relative w-full max-w-[350px] aspect-square group">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full drop-shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]">
              <circle
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth={radius - innerRadius}
                className="dark:stroke-slate-800"
              />
              {slices.map((slice: any, index: number) => slice.value > 0 && (
                <path
                  key={index}
                  d={slice.pathData}
                  fill={slice.color}
                  className="transition-all duration-700 hover:opacity-90 cursor-pointer hover:stroke-white dark:hover:stroke-slate-900 stroke-[4]"
                  onClick={() => {
                    onCategoryClick(slice.category || '', slice.label);
                  }}
                >
                  <title>{`${slice.label}: ${toArabicNumerals(slice.value)}`}</title>
                </path>
              ))}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-slate-400 dark:text-slate-500 text-sm font-bold">إجمالي القوة</span>
              <span className="text-5xl font-black text-blue-600 dark:text-blue-500 my-2 leading-none">
                {toArabicNumerals(total)}
              </span>
              <span className="text-slate-400 dark:text-slate-500 text-xs">فرد</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* كارت التفاصيل - يأخذ مساحة 3 من 5 */}
      <Card className="md:col-span-3 border-2 shadow-lg bg-white dark:bg-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
          <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
            <Database className="w-6 h-6 text-green-600 dark:text-green-400" />
            تفاصيل القوة
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {/* كارت الموجود فعلي - مميز في الأعلى */}
          {actualPresent && (
            <div
              className="mb-4 p-4 rounded-2xl bg-gradient-to-l from-green-50 to-white dark:from-green-900/20 dark:to-slate-800 border-r-4 border-green-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group/active cursor-pointer"
              onClick={() => onCategoryClick(actualPresent.category || '', actualPresent.label)}
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 group-hover/active:scale-110 transition-transform">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{actualPresent.label}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">القوة الحالية المتواجدة بالعمل</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-3xl font-black text-green-600 dark:text-green-400 leading-none">
                  {toArabicNumerals(actualPresent.value)}
                </span>
                <span className="text-xs font-bold text-green-600/80 dark:text-green-400 mt-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 rounded-full">
                  {toArabicNumerals((total > 0 ? (actualPresent.value / total) * 100 : 0).toFixed(1))}٪
                </span>
              </div>
            </div>
          )}

          {/* كارت إجمالي الخارج */}
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-l from-cyan-50 to-white dark:from-cyan-900/20 dark:to-slate-800 border-r-4 border-cyan-500 shadow-sm flex items-center justify-between hover:shadow-md transition-all group/outside">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 group-hover/outside:scale-110 transition-transform">
                <LogOut className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">إجمالي الخارج</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">إجمالي القوة خارج العمل</p>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-3xl font-black text-cyan-600 dark:text-cyan-400 leading-none">
                {toArabicNumerals(totalOutside)}
              </span>
              <span className="text-xs font-bold text-cyan-600/80 dark:text-cyan-400 mt-1 px-2 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 rounded-full">
                {toArabicNumerals((total > 0 ? (totalOutside / total) * 100 : 0).toFixed(1))}٪
              </span>
            </div>
          </div>

          {/* باقي التصنيفات - شبكة */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {otherCategories.map((item: any, index: number) => (
              <div
                key={index}
                onClick={() => {
                  if (item.category === 'rest') {
                    item.onEdit?.();
                  } else {
                    onCategoryClick(item.category || '', item.label);
                  }
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 transition-all group/item cursor-pointer hover:bg-white dark:hover:bg-slate-700 hover:shadow-lg hover:scale-[1.02]`}
              >
                <div className="flex items-center gap-2 mb-2 w-full justify-center">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 truncate max-w-[80%]">
                    {item.label}
                  </span>
                  {item.category === 'rest' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 bg-slate-100 dark:bg-slate-800 rounded-full"
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        item.onEdit?.();
                      }}
                    >
                      <Database className="w-2.5 h-2.5" />
                    </Button>
                  )}
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-xl sm:text-2xl font-black text-slate-700 dark:text-slate-200 leading-none mb-1">
                    {toArabicNumerals(item.value)}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    {toArabicNumerals((total > 0 ? (item.value / total) * 100 : 0).toFixed(1))}٪
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isRestDialogOpen} onOpenChange={setIsRestDialogOpen}>
        <DialogContent className="max-w-[300px]" dir="rtl">
          <DialogHeader>
            <DialogTitle>تحديث الراحات</DialogTitle>
            <DialogDescription>
              أدخل القيمة الجديدة.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="flex items-center gap-4">
              <Label htmlFor="rest-count" className="whitespace-nowrap">
                العدد
              </Label>
              <Input
                id="rest-count"
                type="number"
                value={restCount}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRestCount(parseInt(e.target.value) || 0)}
                className="col-span-3 text-right"
                dir="ltr"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdateRest} size="sm">حفظ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Dashboard() {
  const { can } = usePermissions();
  const { auth, personnel_total, drivers_total, today_leaves_count, evaluation_due_count, globalNotifications, statistics: statsData, default_department, sub_department_stats } = usePage<SharedData>().props;
  const statistics = statsData as PersonnelStatistics | undefined;

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState({ key: '', label: '' });

  const handleCategoryClick = (key: string, label: string) => {
    setSelectedCategory({ key, label });
    setDetailDialogOpen(true);
  };


  // حساب الإحصائيات
  const totalPersonnel = personnel_total;
  const drivers = drivers_total;
  const todayLeavesCount = today_leaves_count || 0;
  const eligibleForEvaluation = evaluation_due_count || 0;

  const statCards = [
    {
      title: 'القوة كاملة',
      value: totalPersonnel,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      onClick: () => router.visit(route('dashboard.full-force')),
      permission: 'view-personnel'
    },
    {
      title: 'السائقين',
      value: drivers,
      icon: Car,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      onClick: () => router.visit(route('dashboard.drivers')),
      permission: 'view-personnel'
    },
    {
      title: 'الإجازات اليوم',
      value: todayLeavesCount,
      icon: Calendar,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      onClick: () => router.visit(route('vacations.index')),
      permission: 'view-vacations'
    },
    {
      title: 'التقييم',
      value: eligibleForEvaluation,
      icon: ClipboardList,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      onClick: () => router.visit('/dashboard/evaluation'),
      permission: 'view-ledgers'
    },
  ].filter(card => !card.permission || can(card.permission));

  const alerts = globalNotifications?.recent.map((n: any) => ({
    id: n.id,
    type: n.type,
    message: n.message,
    date: formatDateArabic(n.created_at),
  })) || [];

  const quickLinks = [
    { label: 'الجزاءات', page: route('dashboard.penalties'), icon: AlertTriangle, color: 'text-red-600', bgColor: 'bg-red-50', darkBg: 'dark:bg-red-900/20', permission: 'view-dashboard' },
    { label: 'ممنوعين من السلاح', page: route('dashboard.weapons-ban'), icon: ShieldAlert, color: 'text-orange-600', bgColor: 'bg-orange-50', darkBg: 'dark:bg-orange-900/20', permission: 'view-dashboard' },
    { label: 'المعاملين بقرارات طبية', page: route('reports.medical'), icon: Activity, color: 'text-blue-600', bgColor: 'bg-blue-50', darkBg: 'dark:bg-blue-900/20', permission: 'view-ledgers' },
    { label: 'العلاوات التشجيعية', page: route('reports.incentive'), icon: Award, color: 'text-yellow-600', bgColor: 'bg-yellow-50', darkBg: 'dark:bg-yellow-900/20', permission: 'view-ledgers' },
    { label: 'تقرير النفقة', page: route('reports.alimony'), icon: Banknote, color: 'text-amber-600', bgColor: 'bg-amber-50', darkBg: 'dark:bg-amber-900/20', permission: 'view-ledgers' },
    { label: 'تقرير المرضى', page: route('reports.disease'), icon: Stethoscope, color: 'text-blue-600', bgColor: 'bg-blue-50', darkBg: 'dark:bg-blue-900/20', permission: 'view-ledgers' },
    { label: 'الشكاوى', page: route('reports.complaints'), icon: MessageSquareWarning, color: 'text-rose-600', bgColor: 'bg-rose-50', darkBg: 'dark:bg-rose-900/20', permission: 'view-ledgers' },
    { label: 'الأحكام القضائية', page: route('reports.judicial'), icon: Gavel, color: 'text-cyan-600', bgColor: 'bg-cyan-50', darkBg: 'dark:bg-cyan-900/20', permission: 'view-ledgers' },
    { label: 'توزيع القوة', page: route('departments.index'), icon: LayoutDashboard, color: 'text-emerald-600', bgColor: 'bg-emerald-50', darkBg: 'dark:bg-emerald-900/20', permission: 'view-department-overview' },
    { label: 'النسخ الاحتياطي', page: route('backup.index'), icon: Database, color: 'text-purple-600', bgColor: 'bg-purple-50', darkBg: 'dark:bg-purple-900/20', permission: 'manage-backup' },
  ].filter(link => !link.permission || can(link.permission));

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
        {/* العنوان */}
        <PageGradientHeader
          title={default_department ? `لوحة التحكم - ${default_department.name}` : 'لوحة التحكم'}
          description="نظرة عامة على بيانات الأفراد والإحصائيات"
        />

        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {statCards.map((card: any, index: number) => (
            <Card
              key={index}
              className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2 shadow-lg bg-white dark:bg-slate-800 pb-4"
              onClick={card.onClick}
            >
              <CardHeader className="flex items-center justify-between pb-3 flex-row-reverse">
                <div className={`p-4 rounded-xl ${card.bgColor} dark:bg-opacity-20 shadow-md`}>
                  <card.icon className={`w-7 h-7 ${card.color} dark:brightness-125`} />
                </div>
                <CardTitle className="text-lg sm:text-xl font-bold text-slate-700 dark:text-slate-200">{card.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2 justify-end">
                  <span className="text-4xl text-slate-800 dark:text-slate-100 font-mono font-semibold">{toArabicNumerals(card.value)}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">فرد</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>


        {/* الصف الثاني */}
        <div className={`grid grid-cols-1 ${can('view-notifications') ? 'md:grid-cols-2' : 'grid-cols-1'} gap-4 sm:gap-5 md:gap-6`}>
          {/* الوصول السريع */}
          <Card className="border-2 shadow-lg bg-white dark:bg-slate-800 overflow-hidden">
            <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
              <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                وصول سريع
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                {quickLinks.map((link: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => router.visit(link.page)}
                    className="group flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300 gap-3"
                  >
                    <div className={`p-3 rounded-xl ${link.bgColor} ${link.darkBg} group-hover:scale-110 transition-transform duration-300`}>
                      <link.icon className={`w-6 h-6 ${link.color}`} />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 text-center">
                      {link.label}
                    </span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* التنبيهات */}
          {can('view-notifications') && (
            <Card className="border-2 shadow-lg bg-white dark:bg-slate-800">
              <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                  <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-500" />
                  التنبيهات الهامة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3 pt-4 sm:pt-6">
                {alerts.length > 0 ? (
                  alerts.map((alert: any) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-l from-slate-50 to-white dark:from-slate-700 dark:to-slate-700 border border-slate-100 dark:border-slate-600 hover:shadow-md transition-all flex-row-reverse"
                    >
                      <AlertCircle
                        className={`w-6 h-6 flex-shrink-0 mt-0.5 ${alert.type === 'warning' ? 'text-amber-500 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400'
                          }`}
                      />
                      <div className="flex-1 text-right">
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">{alert.message}</p>
                        <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 sm:mt-1.5">{alert.date}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-slate-500 dark:text-slate-400 py-6 sm:py-8 bg-slate-50 dark:bg-slate-700 rounded-lg sm:rounded-xl text-sm sm:text-base">لا توجد تنبيهات</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* مخططات الإحصائيات */}
        {statistics && (
          <DonutChart
            statistics={statistics}
            onCategoryClick={handleCategoryClick}
          />
        )}

        <StatisticsDetailDialog
          isOpen={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          category={selectedCategory.key}
          label={selectedCategory.label}
        />

        {/* توزيع القوة على الأقسام الفرعية */}
        {default_department && sub_department_stats && sub_department_stats.length > 0 && (
          <Card className="border-2 shadow-lg bg-white dark:bg-slate-800">
            <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
              <CardTitle className="flex items-center justify-between w-full text-slate-800 dark:text-slate-100">
                <div className="flex items-center gap-3">
                  <Building2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  توزيع القوة - {default_department.name}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs h-8 border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  onClick={() => router.visit(route('departments.default-sub-departments'))}
                >
                  عرض الكل
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {[...sub_department_stats]
                  .sort((a, b) => (b.personnels_count || 0) - (a.personnels_count || 0))
                  .map((sub: any) => (
                    <div
                      key={sub.id}
                      onClick={() => router.visit(route('sub-department.show', { id: sub.id }))}
                      className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 transition-all cursor-pointer hover:bg-white dark:hover:bg-slate-700 hover:shadow-lg hover:scale-[1.02]"
                    >
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 text-center mb-2 line-clamp-2">
                        {sub.name}
                      </span>
                      <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 leading-none mb-1">
                        {toArabicNumerals(sub.personnels_count || 0)}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        فرد
                      </span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
