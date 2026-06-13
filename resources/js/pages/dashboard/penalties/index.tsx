import { Head, useRemember } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { AlertTriangle, AlertOctagon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toArabicNumerals } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { type PageInfoData } from '@/components/PageInfoButton';
import { PenaltiesManagement } from './components/PenaltiesManagement';
import { Department } from '@/types';

const penaltiesPageInfo: PageInfoData = {
    title: 'نظام إدارة الجزاءات',
    description: 'تتيح هذه الصفحة لمسؤولي النظام إمكانية تسجيل ومتابعة كافة الجزاءات الموقعة على الأفراد، سواء كانت جزاءات صغرى أو كبرى، مع إمكانية البحث المتقدم والطباعة والتصدير.',
    sections: [
        {
            title: 'التبويب والفرز',
            icon: '📋',
            items: [
                'جزاءات صغرى: لمتابعة المخالفات الاعتيادية وتوقيعات الجزاء المباشرة مثل الخصومات.',
                'جزاءات كبرى: لمتابعة المخالفات الجسيمة والتأديبية مع إمكانية استعراض تفاصيل المخالفة كاملة.'
            ]
        },
        {
            title: 'إدارة القيود والجزاءات',
            icon: '⚙️',
            items: [
                'إضافة جزاء: بالضغط على "إضافة قيد جديد" لتسجيل جزاء لفرد محدد وتحديد نوعه ومقداره.',
                'تعديل وحذف: خيارات تعديل البيانات المدخلة أو حذف القيود الفردية بشكل نهائي.',
                'الحذف الجماعي: تحديد قيود متعددة من الجدول ثم الضغط على "حذف المحدد" لإزالتها دفعة واحدة.'
            ]
        },
        {
            title: 'البحث والمعاينة التفصيلية',
            icon: '🔍',
            items: [
                'يمكن البحث فورياً داخل الجدول بالاسم، الرقم العسكري، أو تفاصيل الجزاء.',
                'اضغط على اسم الفرد للانتقال المباشر لملف بياناته الشخصي.',
                'أيقونة الملف الأصفر (📄) تفتح نافذة لعرض الملاحظات المكتوبة بالكامل.',
                'أيقونة الإنذار (⚠️) في الجزاءات الكبرى تفتح نافذة مخصصة لعرض تفاصيل ووصف المخالفة.'
            ]
        },
        {
            title: 'الطباعة والتصدير',
            icon: '🖨️',
            items: [
                'زر "إكسيل": لتنزيل القائمة المعروضة حالياً وتصديرها بصيغة Excel.',
                'زر "طباعة": لفتح نافذة المعاينة والطباعة المنسقة مع مراعاة إعدادات ورق الـ Landscape والشعارات المعتمدة.'
            ]
        }
    ],
    tips: [
        'تأكد من اختيار التبويب الصحيح (صغرى أو كبرى) قبل البدء في إضافة أو تعديل أي قيد.',
        'عملية الحذف الجماعي تتطلب صلاحيات خاصة ولا يمكن التراجع عنها بعد تأكيد الإجراء.'
    ]
};

export default function Penalties({ print_settings }: { print_settings?: Department }) {
    const { can } = usePermissions();
    const [counts, setCounts] = useState({ minor: 0, major: 0 });
    const [activeTab, setActiveTab] = useRemember('minor', 'penalties-active-tab');

    useEffect(() => {
        // Fetch counts for both ledgers
        Promise.all([
            axios.get('/api/ledgers/minor-penalties-ledger/entries'),
            axios.get('/api/ledgers/major-penalties-ledger/entries')
        ]).then(([minorRes, majorRes]) => {
            setCounts({
                minor: minorRes.data.data?.length || 0,
                major: majorRes.data.data?.length || 0
            });
        }).catch(err => console.error('Failed to fetch penalties counts', err));
    }, []);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const tab = urlParams.get('tab');
        if (tab && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [window.location.search]);

    const handleTabChange = (value: string) => {
        if (value === activeTab) return;
        setActiveTab(value);
        
        const url = new URL(window.location.href);
        url.searchParams.set('tab', value);
        window.history.pushState(window.history.state, '', url.toString());
    };

    useEffect(() => {
        const handlePopState = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const tab = urlParams.get('tab') || 'minor';
            setActiveTab(tab);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    if (!can('view-dashboard')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <AlertTriangle className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الجزاءات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Head title="الجزاءات" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الجزاءات"
                    description="متابعة الجزاءات الصغرى والكبرى الموقعة على الأفراد"
                    pageInfo={penaltiesPageInfo}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white">الجزاءات</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2">متابعة الجزاءات الصغرى والكبرى الموقعة على الأفراد</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm">
                            <AlertTriangle className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                {/* التبويبات */}
                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full" dir="rtl">
                    <TabsList className="w-full grid grid-cols-2 h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
                        <TabsTrigger
                            value="minor"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                {toArabicNumerals(counts.minor)}
                            </Badge>
                            <AlertTriangle className="w-4 h-4" />
                            جزاءات صغرى
                        </TabsTrigger>
                        <TabsTrigger
                            value="major"
                            className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md flex items-center gap-2 flex-row-reverse text-base h-full rounded-xl transition-all text-slate-700 dark:text-slate-300 font-bold"
                        >
                            <Badge variant="secondary" className="px-1.5 h-5 min-w-[20px] justify-center bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                {toArabicNumerals(counts.major)}
                            </Badge>
                            <AlertOctagon className="w-4 h-4" />
                            جزاءات كبرى
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="minor" className="mt-0 space-y-4">
                        <PenaltiesManagement type="minor" print_settings={print_settings} />
                    </TabsContent>
                    <TabsContent value="major" className="mt-0 space-y-4">
                        <PenaltiesManagement type="major" print_settings={print_settings} />
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
