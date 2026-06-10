import { Card, CardContent } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Building2, Users } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { toArabicNumerals } from '@/lib/utils';

interface SubDepartmentData {
    id: number;
    name: string;
    personnels_count: number;
}

interface Props {
    department: { id: number; name: string };
    subDepartments: SubDepartmentData[];
}

export default function DefaultSubDepartments() {
    const { department, subDepartments } = usePage<{ department: Props['department']; subDepartments: Props['subDepartments'] }>().props;

    const totalPersonnel = subDepartments.reduce((sum, sub) => sum + (sub.personnels_count || 0), 0);

    return (
        <DashboardLayout>
            <div className="p-6 max-w-7xl mx-auto" dir="rtl">
                <PageGradientHeader
                    title={`الأقسام الفرعية - ${department.name}`}
                    description={`عرض الأقسام الفرعية للجهة الافتراضية "${department.name}"`}
                    pageInfo={{
                        title: 'الأقسام الفرعية للجهة الأساسية',
                        description: 'هذه الصفحة توفر لك وصولاً سريعاً للأقسام الفرعية التابعة للجهة الأساسية المختارة مسبقاً في النظام.',
                        sections: [
                            {
                                title: 'هيكلة الأقسام الفرعية',
                                items: [
                                    'بطاقات الأقسام: يعرض النظام كل قسم كبطاقة منفصلة تحتوي على اسم القسم وعدد الأفراد المسجلين بداخله.',
                                    'الترتيب التلقائي: يتم ترتيب الأقسام تنازلياً بحيث تظهر الأقسام ذات العدد الأكبر من الأفراد في البداية.',
                                    'الانتقال للتفاصيل: الضغط على أي بطاقة قسم سيقوم بتحويلك فوراً لصفحة استعراض أفراد وتفاصيل ذلك القسم.'
                                ]
                            },
                            {
                                title: 'إحصائيات الجهة',
                                items: [
                                    'إجمالي الأقسام الفرعية: يظهر لك العدد الكلي للأقسام המدرجة تحت هذه الجهة.',
                                    'إجمالي الأفراد: مجموع القوة البشرية لكافة الأقسام المعروضة هنا.'
                                ]
                            }
                        ],
                        tips: [
                            'إذا كانت بطاقة القسم خالية من الأفراد (0 فرد)، يمكنك الضغط عليها لإضافة وتوزيع أفراد جدد بداخلها.'
                        ]
                    }}
                />

                {/* Summary Card */}
                <Card className="mb-8 border-blue-200 dark:border-blue-800">
                    <CardContent className="p-6 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500 dark:bg-blue-600 text-white">
                                <Building2 className="w-6 h-6" />
                            </div>
                            <div className="text-right">
                                <p className="text-gray-600 dark:text-gray-400 text-sm">إجمالي الأقسام الفرعية</p>
                                <p className="text-3xl text-blue-700 dark:text-blue-400 font-mono font-semibold">{toArabicNumerals(subDepartments.length)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-green-500 dark:bg-green-600 text-white">
                                <Users className="w-6 h-6" />
                            </div>
                            <div className="text-right">
                                <p className="text-gray-600 dark:text-gray-400 text-sm">إجمالي الأفراد</p>
                                <p className="text-3xl text-green-700 dark:text-green-400 font-mono font-semibold">{toArabicNumerals(totalPersonnel)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Sub Departments Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[...subDepartments]
                        .sort((a, b) => (b.personnels_count || 0) - (a.personnels_count || 0))
                        .map((sub) => (
                            <Card
                                key={sub.id}
                                className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2 shadow-lg bg-white dark:bg-slate-800"
                                onClick={() => {
                                    const urlParams = new URLSearchParams(window.location.search);
                                    const from = urlParams.get('from');
                                    router.visit(route('sub-department.show', { id: sub.id, from }));
                                }}
                            >
                                <CardContent className="p-6">
                                    <div className="flex flex-col items-center text-center gap-4">
                                        <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                            <Building2 className="w-7 h-7" />
                                        </div>
                                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                                            {toArabicNumerals(sub.name)}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                            <span className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400">
                                                {toArabicNumerals(sub.personnels_count || 0)}
                                            </span>
                                            <span className="text-sm text-slate-500 dark:text-slate-400">فرد</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                </div>

                {subDepartments.length === 0 && (
                    <Card className="border-dashed border-2 border-slate-200 dark:border-slate-700">
                        <CardContent className="p-10 text-center text-slate-500 dark:text-slate-400">
                            لا توجد أقسام فرعية لهذه الجهة.
                        </CardContent>
                    </Card>
                )}
            </div>
        </DashboardLayout>
    );
}
