import { Head } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Building2, Shield } from 'lucide-react';
import { SecondmentsManagement } from '../persons/components/SecondmentsManagement';
import { usePermissions } from '@/hooks/usePermissions';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { toArabicNumerals } from '@/lib/utils';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export default function Secondments() {
    const { can } = usePermissions();
    const [totalCounts, setTotalCounts] = useState(0);

    const fetchTotalCounts = useCallback(() => {
        const ledgerIds = [
            'internal-delegation-ledger',
            'external-delegation-ledger',
            'foreign-ministry-secondment-ledger'
        ];

        const urlParams = new URLSearchParams(window.location.search);
        
        axios.get('/api/ledgers/multiple-counts', {
            params: {
                ledger_ids: ledgerIds,
                active_today: 'true',
                department_id: urlParams.get('department_id'),
                sub_department_id: urlParams.get('sub_department_id'),
                rank_id: urlParams.get('rank_id'),
                governorate_id: urlParams.get('governorate_id')
                
            }
        })
        .then(res => {
            if (res.data.success) {
                const total = Object.values(res.data.counts).reduce((acc: number, curr: any) => acc + (curr || 0), 0);
                setTotalCounts(total as number);
            }
        })
        .catch(err => console.error('Failed to fetch secondment counts', err));
    }, []);

    useEffect(() => {
        fetchTotalCounts();
    }, [fetchTotalCounts]);

    if (!can('view-secondments')) {
        return (
            <DashboardLayout>
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <Shield className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الانتدابات</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    const urlParams = new URLSearchParams(window.location.search);

    return (
        <DashboardLayout>
            <Head title="الانتدابات" />
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="الانتدابات"
                    description="متابعة الانتدابات الداخلية والخارجية وندب وزارة الخارجية"
                    pageInfo={{
                        title: 'الانتدابات',
                        description: 'هذه الصفحة تُستخدم لمتابعة انتداب الأفراد بأنواعها المختلفة. الانتداب هو إلحاق الفرد بجهة عمل مختلفة بشكل مؤقت مع احتفاظه بدرجته الوظيفية.',
                        sections: [
                            {
                                title: 'أنواع الانتدابات',
                                icon: '🏢',
                                items: [
                                    'انتداب داخلي: انتداب لجهة داخل البلاد.',
                                    'انتداب خارجي: انتداب لجهة خارج البلاد.',
                                    'ندب وزارة الخارجية: ندب خاص لمهام وزارة الخارجية.',
                                ]
                            },
                            {
                                title: 'الإجراءات',
                                icon: '⚙️',
                                items: [
                                    'يمكن إضافة انتداب جديد من خلال زر الإضافة في كل تبويب.',
                                    'يمكن تعديل تاريخ الانتهاء أو حذف أي انتداب.',
                                    'انتهاء الانتداب يُغير حالة الفرد تلقائياً.',
                                ]
                            },
                        ],
                        tips: [
                            'العداد يعرض الانتدابات النشطة الآن فقط.',
                            'يمكن التنقل بين أنواع الانتدابات من التبويبات.',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6 text-right">
                        <div className="flex-1 text-right space-y-3">
                            <div>
                                <h1 className="text-3xl text-white">الانتدابات</h1>
                                <p className="text-lg text-blue-100 dark:text-blue-200 mt-2">متابعة الانتدابات الداخلية والخارجية وندب وزارة الخارجية</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 bg-white/10 backdrop-blur-lg px-8 py-5 rounded-[2rem] border border-white/20 shadow-2xl transition-all hover:bg-white/15">
                            <div className="text-right">
                                <p className="text-blue-100 text-[10px] sm:text-xs font-black mb-1 opacity-80 uppercase tracking-widest">
                                    إجمالي الانتدابات (النشطة)
                                </p>
                                <div className="flex items-baseline gap-2 justify-end">
                                    <span className="text-4xl sm:text-5xl font-black text-white tracking-tighter drop-shadow-sm">
                                        {toArabicNumerals(totalCounts)}
                                    </span>
                                    <span className="text-white/70 text-xs font-bold">فرد</span>
                                </div>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/30 to-white/10 flex items-center justify-center shadow-inner border border-white/10 group">
                                <Building2 className="w-7 h-7 text-white group-hover:rotate-12 transition-transform" />
                            </div>
                        </div>
                    </div>
                </PageGradientHeader>

                <div className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                    <SecondmentsManagement 
                        departmentId={urlParams.get('department_id') || undefined}
                        subDepartmentId={urlParams.get('sub_department_id') || undefined}
                        rankId={urlParams.get('rank_id') || undefined}
                        governorateId={urlParams.get('governorate_id') || undefined}
                        initialFilter={urlParams.get('filter')}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
