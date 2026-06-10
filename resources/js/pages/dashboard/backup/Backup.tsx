import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
import { toast } from 'sonner';
import {
    Database,
    Download,
    Upload,
    HardDrive,
    Clock,
    CheckCircle,
    AlertCircle,
    Trash2,
    Calendar,
} from 'lucide-react';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { usePage, router } from '@inertiajs/react';
import { formatDateArabic } from '@/lib/utils';
import { type SharedData } from '@/types';
import { route } from 'ziggy-js';
import { usePermissions } from '@/hooks/usePermissions';
import { ShieldAlert } from 'lucide-react';

interface Backup {
    id: string;
    name: string;
    date: string;
    time: string;
    size: string;
    type: 'manual' | 'auto';
    status: 'completed' | 'failed';
    recordsCount: number;
}

interface BackupPageProps extends SharedData {
    backups?: Backup[];
    last_backup?: string;
    database_size?: string;
}

export default function Backup() {
    const { can } = usePermissions();
    const { backups: initialBackups = [], last_backup, database_size } = usePage<BackupPageProps>().props;

    const [backups, setBackups] = useState<Backup[]>(initialBackups);
    const [isCreating, setIsCreating] = useState(false);
    const [creatingProgress, setCreatingProgress] = useState(0);
    const [deleteBackupId, setDeleteBackupId] = useState<string | null>(null);
    const [restoreBackupId, setRestoreBackupId] = useState<string | null>(null);
    const [showClearAllDialog, setShowClearAllDialog] = useState(false);

    useEffect(() => {
        setBackups(initialBackups);
    }, [initialBackups]);

    const handleCreateBackup = () => {
        setIsCreating(true);
        setCreatingProgress(0);

        // محاكاة شريط التقدم أثناء الطلب الحقيقي
        const interval = setInterval(() => {
            setCreatingProgress((prev) => (prev >= 90 ? 90 : prev + 5));
        }, 200);

        router.post(route('backup.create'), {}, {
            onSuccess: () => {
                clearInterval(interval);
                setCreatingProgress(100);
                setTimeout(() => {
                    setIsCreating(false);
                    setCreatingProgress(0);
                    toast.success('تم إنشاء النسخة الاحتياطية بنجاح');
                }, 500);
            },
            onError: () => {
                clearInterval(interval);
                setIsCreating(false);
                toast.error('حدث خطأ أثناء إنشاء النسخة الاحتياطية');
            }
        });
    };

    const handleDownloadBackup = (backup: Backup) => {
        window.location.href = route('backup.download', { id: backup.id });
        toast.success(`جاري تحميل النسخة: ${backup.name}`);
    };

    const handleRestoreBackup = (backupId: string) => {
        router.post(route('backup.restore', { id: backupId }), {}, {
            onSuccess: () => {
                toast.success('تم استعادة النسخة الاحتياطية بنجاح');
                setRestoreBackupId(null);
                // إعادة تحميل الصفحة بعد الاستعادة
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            },
            onError: () => {
                toast.error('فشل استعادة النسخة الاحتياطية');
                setRestoreBackupId(null);
            }
        });
    };

    const handleDeleteBackup = (backupId: string) => {
        router.delete(route('backup.delete', { id: backupId }), {
            onSuccess: () => {
                toast.success('تم حذف النسخة الاحتياطية');
                setDeleteBackupId(null);
            },
            onError: () => {
                toast.error('حدث خطأ أثناء الحذف');
            }
        });
    };

    const handleClearAllData = () => {
        router.post(route('backup.clear-all-data'), {}, {
            onSuccess: () => {
                toast.success('تم مسح جميع البيانات بنجاح');
                setShowClearAllDialog(false);
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            },
            onError: () => {
                toast.error('فشل مسح البيانات');
                setShowClearAllDialog(false);
            }
        });
    };

    const handleUploadBackup = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.zip';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                const formData = new FormData();
                formData.append('file', file);

                router.post(route('backup.upload'), formData, {
                    onSuccess: () => {
                        toast.success('تم رفع النسخة الاحتياطية بنجاح');
                    },
                    onError: () => {
                        toast.error('فشل رفع النسخة الاحتياطية');
                    }
                });
            }
        };
        input.click();
    };

    const totalSize = backups.reduce((acc, backup) => {
        const size = parseFloat(backup.size.replace(' MB', ''));
        return acc + size;
    }, 0);

    if (!can('manage-backup')) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800" dir="rtl">
                    <div className="text-center space-y-4">
                        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                            <ShieldAlert className="w-12 h-12 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">عفواً، ليس لديك صلاحية لمواجهة نظام النسخ الاحتياطي</h2>
                        <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="النسخ الاحتياطي"
                    description="إدارة النسخ الاحتياطية واستعادة البيانات"
                    pageInfo={{
                        title: 'النسخ الاحتياطي للنظام',
                        description: 'هذه الصفحة مخصصة لحماية بيانات النظام من الفقد أو التلف عبر إنشاء نسخ احتياطية وإدارتها بأمان تام.',
                        sections: [
                            {
                                title: 'أهمية النسخ الاحتياطي',
                                content: 'يتيح لك النظام أخذ نسخة مطابقة من جميع قواعد البيانات والملفات الموجودة، لتتمكن من استعادتها في حالة الطوارئ.'
                            },
                            {
                                title: 'الإجراءات الأساسية',
                                content: 'يمكنك هنا: إنشاء نسخة احتياطية جديدة، رفع نسخة من جهازك، تحميل النسخ الموجودة، أو استعادة النظام لنسخة سابقة.'
                            },
                            {
                                title: 'مسح كافة البيانات (تحذير)',
                                content: 'يوجد زر أحمر خطير لمسح كافة بيانات النظام تماماً، استخدمه بحذر شديد وفقط عند الحاجة لتصفير النظام بالكامل.'
                            }
                        ],
                        tips: [
                            'يُفضل أخذ نسخة احتياطية بشكل دوري (مثال: أسبوعياً) وحفظها على قرص خارجي لضمان عدم ضياع البيانات.',
                            'قبل إجراء عملية "استعادة" لنسخة قديمة، قم بإنشاء نسخة احتياطية للوضع الحالي أولاً لتجنب فقدان أي بيانات حديثة.'
                        ]
                    }}
                />

                {/* إحصائيات */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-900">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 justify-between">
                                <div className="flex-1 flex flex-col items-start text-right gap-1">
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">إجمالي النسخ</p>
                                    <p className="text-2xl text-slate-900 dark:text-slate-100">{backups.length}</p>
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center">
                                    <HardDrive className="w-7 h-7 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-900">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 justify-between">
                                <div className="flex-1 flex flex-col items-start text-right gap-1">
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">الحجم الإجمالي</p>
                                    <p className="text-2xl text-slate-900 dark:text-slate-100">{totalSize.toFixed(1)} MB</p>
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center">
                                    <Database className="w-7 h-7 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-900">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4 justify-between">
                                <div className="flex-1 flex flex-col items-start text-right gap-1">
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">آخر نسخة</p>
                                    <p className="text-lg text-slate-900 dark:text-slate-100">
                                        {backups.length > 0 ? formatDateArabic(backups[0].date) : '-'}
                                    </p>
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center">
                                    <Clock className="w-7 h-7 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* أزرار الإجراءات */}
                <Card className="border-0 shadow-lg dark:bg-slate-800">
                    <CardContent className="p-6">
                        <div className="flex gap-4 flex-row-reverse flex-wrap">
                            <Button
                                onClick={handleCreateBackup}
                                disabled={isCreating}
                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-md flex-row-reverse gap-2"
                            >
                                <Database className="w-5 h-5" />
                                إنشاء نسخة احتياطية جديدة
                            </Button>
                            <Button
                                onClick={handleUploadBackup}
                                variant="outline"
                                className="border-2 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex-row-reverse gap-2"
                            >
                                <Upload className="w-5 h-5" />
                                رفع نسخة احتياطية
                            </Button>
                            <div className="flex-1" />
                            <Button
                                onClick={() => setShowClearAllDialog(true)}
                                variant="destructive"
                                className="bg-red-600 hover:bg-red-700 text-white shadow-md flex-row-reverse gap-2"
                            >
                                <Trash2 className="w-5 h-5" />
                                مسح كافة البيانات من النظام
                            </Button>
                        </div>

                        {/* شريط التقدم */}
                        {isCreating && (
                            <div className="mt-6 space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">جاري إنشاء النسخة الاحتياطية...</span>
                                    <span className="text-sm font-medium text-emerald-600">{creatingProgress}%</span>
                                </div>
                                <Progress value={creatingProgress} className="h-2" />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* قائمة النسخ الاحتياطية */}
                <Card className="border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-900">
                    <CardHeader className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                        <CardTitle className="flex items-center gap-2 justify-start text-left">
                            <Database className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                            <span>النسخ الاحتياطية المتوفرة</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="space-y-4">
                            {backups.map((backup) => (
                                <div
                                    key={backup.id}
                                    className="border border-slate-200 dark:border-slate-700 rounded-xl p-5 hover:shadow-md transition-shadow bg-white dark:bg-slate-900"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 text-left space-y-3">
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-medium text-slate-900 dark:text-slate-100">{backup.name}</h3>
                                                <Badge
                                                    variant="default"
                                                    className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200"
                                                >
                                                    {backup.type === 'manual' ? 'يدوي' : 'تلقائي'}
                                                </Badge>
                                                {backup.status === 'completed' ? (
                                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                                ) : (
                                                    <AlertCircle className="w-4 h-4 text-red-600" />
                                                )}
                                            </div>

                                            <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>{formatDateArabic(backup.date)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{backup.time}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <HardDrive className="w-4 h-4" />
                                                    <span>{backup.size}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Database className="w-4 h-4" />
                                                    <span>{backup.recordsCount.toLocaleString('ar-EG')} سجل</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDownloadBackup(backup)}
                                                className="flex-row-reverse gap-2 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600"
                                            >
                                                <Download className="w-4 h-4" />
                                                تحميل
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setRestoreBackupId(backup.id)}
                                                className="flex-row-reverse gap-2 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600"
                                            >
                                                <Upload className="w-4 h-4" />
                                                استعادة
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setDeleteBackupId(backup.id)}
                                                className="text-red-600 hover:bg-red-50 border-red-200"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* تنبيه الاستعادة */}
                <AlertDialog open={restoreBackupId !== null} onOpenChange={() => setRestoreBackupId(null)}>
                    <AlertDialogContent dir="rtl" className="dark:bg-slate-800">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right dark:text-slate-100">تأكيد الاستعادة</AlertDialogTitle>
                            <AlertDialogDescription className="text-right dark:text-slate-400">
                                هل أنت متأكد من استعادة هذه النسخة الاحتياطية؟ سيتم استبدال جميع البيانات الحالية.
                                <br />
                                <strong className="text-red-600">تحذير: هذا الإجراء لا يمكن التراجع عنه.</strong>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-2">
                            <AlertDialogAction
                                onClick={() => restoreBackupId && handleRestoreBackup(restoreBackupId)}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                استعادة
                            </AlertDialogAction>
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* تنبيه الحذف */}
                <AlertDialog open={deleteBackupId !== null} onOpenChange={() => setDeleteBackupId(null)}>
                    <AlertDialogContent dir="rtl" className="dark:bg-slate-800">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right dark:text-slate-100">تأكيد الحذف</AlertDialogTitle>
                            <AlertDialogDescription className="text-right dark:text-slate-400">
                                هل أنت متأكد من حذف هذه النسخة الاحتياطية؟ لن تتمكن من استعادتها لاحقاً.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-2">
                            <AlertDialogAction
                                onClick={() => deleteBackupId && handleDeleteBackup(deleteBackupId)}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                حذف
                            </AlertDialogAction>
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* تنبيه مسح كافة البيانات */}
                <AlertDialog open={showClearAllDialog} onOpenChange={setShowClearAllDialog}>
                    <AlertDialogContent dir="rtl" className="dark:bg-slate-800 border-2 border-red-500">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-right text-red-600 dark:text-red-400 flex items-center gap-2">
                                <ShieldAlert className="w-6 h-6" />
                                تحذير أمني خطير: مسح كافة بيانات النظام
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-right dark:text-slate-300 space-y-4">
                                <p className="font-bold text-lg text-slate-900 dark:text-white">
                                    أنت على وشك القيام بعملية مسح شاملة لكافة البيانات الموجودة على النظام.
                                </p>
                                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-400">
                                    <li>سيتم حذف جميع الجهات والأقسام.</li>
                                    <li>سيتم حذف جميع سجلات الأفراد والقوة.</li>
                                    <li>سيتم مسح كافة الدفاتر والمأموريات والأجازات.</li>
                                    <li>سيتم حذف كافة المرفقات والملفات المرفوعة.</li>
                                </ul>
                                <p className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 font-bold">
                                    تنبيه: هذا الإجراء نهائي ولا يمكن التراجع عنه بأي شكل من الأشكال إلا في حال وجود نسخة احتياطية خارجية.
                                </p>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex-row-reverse gap-2 mt-4">
                            <AlertDialogAction
                                onClick={handleClearAllData}
                                className="bg-red-600 hover:bg-red-700 text-white font-bold px-8"
                            >
                                نعم، أنا متأكد - امسح كل البيانات
                            </AlertDialogAction>
                            <AlertDialogCancel className="border-slate-300 dark:border-slate-600">
                                إلغاء العملية
                            </AlertDialogCancel>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    );
}
