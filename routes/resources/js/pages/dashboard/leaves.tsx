import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Calendar } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { type SharedData } from '@/types';
import { toArabicNumerals } from '@/lib/utils';

export default function TodayLeaves() {
  const { today_leaves_by_type, today_leaves_count } = usePage<SharedData>().props;

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-5 md:space-y-6" dir="rtl">
        {/* العنوان */}
        <PageGradientHeader
          title="الإجازات اليوم"
          description={`إجمالي الإجازات اليوم: ${toArabicNumerals(today_leaves_count || 0)} فرد`}
        />

        {/* بطاقة الإحصائيات */}
        <Card className="border-2 shadow-lg bg-white dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700 bg-gradient-to-l from-amber-50 to-white dark:from-amber-900/20 dark:to-slate-800">
            <CardTitle className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
              <Calendar className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              تفاصيل الإجازات اليوم
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-3">
              {today_leaves_by_type && today_leaves_by_type.length > 0 ? (
                today_leaves_by_type.map((leave) => (
                  <div
                    key={leave.ledger_id}
                    className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-md transition-all p-4 bg-white dark:bg-slate-800"
                    onClick={() => {
                      // Pass query parameter to filter by active today
                      router.visit(`/ledgers/${leave.ledger_id}?view=active_today`);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-lg">
                          <Calendar className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <span className="font-medium text-slate-800 dark:text-slate-100">
                          {leave.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                          {toArabicNumerals(leave.count)}
                        </span>
                        <span className="text-sm text-slate-600 dark:text-slate-400">فرد</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="bg-slate-100 dark:bg-slate-700 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-lg font-medium text-slate-600 dark:text-slate-400">لا توجد إجازات اليوم</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">جميع الأفراد موجودون في العمل</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
