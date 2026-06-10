import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Head, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Printer,
    Image as ImageIcon,
    Type,
    Save,
    Trash2,
    Plus,
    Settings,
    Building2,
    CheckCircle2,
    Layout,
    Signature,
    Upload,
    FileSpreadsheet,
    FileUp,
    Download
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { route } from 'ziggy-js';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { ReactSelect } from '@/components/ui/react-select-wrapper';

interface Department {
    id: number;
    name: string;
    default: boolean;
    header_right_type: string;
    header_right_content: string | null;
    header_left_type: string;
    header_left_content: string | null;
    header_center_text: string | null;
    footer_text: string | null;
    signatures: any[] | null;
    logo: string | null;
}

interface LedgerDefinition {
    id: string;
    name: string;
    category: string;
    fields: {
        id: number;
        label: string;
        key: string;
    }[];
}

interface Props {
    departments: Department[];
    defaultDepartment: Department | null;
    systemLogo: string | null;
    ledgerDefinitions: LedgerDefinition[];
}

export default function PrintSettings({ departments, defaultDepartment, systemLogo, ledgerDefinitions }: Props) {
    const [activeTab, setActiveTab] = useState('global');
    const [selectedDeptId, setSelectedDeptId] = useState<number>(defaultDepartment?.id || departments.find(d => d.default)?.id || departments[0]?.id || 0);
    const [isLoading, setIsLoading] = useState(false);

    // Import State
    const [importTarget, setImportTarget] = useState<'personnel' | 'ledger'>('personnel');
    const [selectedLedgerId, setSelectedLedgerId] = useState<string>('');
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [importResult, setImportResult] = useState<{ success: boolean, message: string, not_found?: { id: string, reason: string }[] } | null>(null);

    const [deptData, setDeptData] = useState<any>({
        header_right_type: 'image',
        header_right_content: '',
        header_left_type: 'image',
        header_left_content: '',
        header_center_text: '',
        signatures: {
            right: { label: '', name: '', image: '' },
            left: { label: '', name: '', image: '' }
        },
        logo: '',
    });

    useEffect(() => {
        const dept = departments.find(d => d.id === selectedDeptId);
        if (dept) {
            const sigs = (dept.signatures as any) || {};
            setDeptData({
                header_right_type: dept.header_right_type || 'image',
                header_right_content: dept.header_right_content || '',
                header_left_type: dept.header_left_type || 'image',
                header_left_content: dept.header_left_content || '',
                header_center_text: dept.header_center_text || '',
                signatures: {
                    right: sigs.right || { label: '', name: '', image: '' },
                    left: sigs.left || { label: '', name: '', image: '' }
                },
                logo: dept.logo || '',
            });
        }
    }, [selectedDeptId, departments]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: string, isSignature = false, side: 'right' | 'left' | '' = '') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                if (isSignature && side) {
                    setDeptData({
                        ...deptData,
                        signatures: {
                            ...deptData.signatures,
                            [side]: { ...deptData.signatures[side], image: base64String }
                        }
                    });
                } else {
                    setDeptData({ ...deptData, [field]: base64String });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const updateSignature = (side: 'right' | 'left', field: string, value: string) => {
        setDeptData({
            ...deptData,
            signatures: {
                ...deptData.signatures,
                [side]: { ...deptData.signatures[side], [field]: value }
            }
        });
    };



    const saveDeptSettings = async () => {
        setIsLoading(true);
        try {
            const response = await axios.put(route('api.settings.department.print', { id: selectedDeptId }), deptData);
            if (response.data.success) {
                toast.success(response.data.message);
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء حفظ الإعدادات');
        } finally {
            setIsLoading(false);
        }
    };

    const handleImport = async () => {
        if (!importFile) {
            toast.error('يرجى اختيار ملف أولاً');
            return;
        }

        setIsImporting(true);
        setImportResult(null);
        const formData = new FormData();
        formData.append('file', importFile);
        formData.append('target', importTarget);
        if (importTarget === 'ledger') {
            formData.append('ledger_id', selectedLedgerId);
        }

        try {
            const response = await axios.post(route('api.data.import'), formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (response.data.success) {
                toast.success(response.data.message);
                setImportResult(response.data);
                setImportFile(null);
            } else {
                toast.error(response.data.message || 'فشل الاستيراد');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء الاستيراد');
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <DashboardLayout>
            <Head title="إعدادات الطباعة والنظام" />
            <div className="flex flex-col gap-8 p-6" dir="rtl">
                <PageGradientHeader
                    title="إعدادات النظام"
                    description="تخصيص شعار النظام وإعدادات التقارير والطباعة لكل جهة."
                    pageInfo={{
                        title: 'إعدادات النظام',
                        description: 'من هنا يمكن تخصيص النظام وتحميل البيانات بالجملة عبر ملفات Excel.',
                        sections: [
                            {
                                title: 'شعار النظام',
                                icon: '🎨',
                                items: [
                                    'يمكن تخصيص شعار مختلف لكل جهة في النظام.',
                                    'سيظهر الشعار في صفحة الدخول والقائمة الجانبية لكل جهة.',
                                ]
                            },
                            {
                                title: 'استيراد بيانات',
                                icon: '📂',
                                items: [
                                    'يمكن استيراد بيانات الأفراد من ملف Excel.',
                                    'يمكن استيراد بيانات أي دفتر (أجازات، غياب، إلخ) من Excel.',
                                    'حمل نموذج الاستيراد واملأه بالبيانات وارفعه.',
                                ]
                            },
                        ],
                        tips: [
                            'تأكد من تطابق أسماء الأعمدة في ملف Excel مع الحقول المطلوبة.',
                            'يمكن تحميل نموذج جاهز لكل دفتر من زر "تحميل نموذج الاستيراد".',
                        ]
                    }}
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right">
                            <h1 className="text-3xl font-black text-white">إعدادات النظام </h1>
                            <p className="mt-2 text-lg font-medium text-blue-100">تخصيص الهوية البصرية وإعدادات المطبوعات الرسمية.</p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/20">
                            <Settings className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
                    <div className="flex justify-center">
                        <TabsList className="bg-white/50 dark:bg-slate-900/50 p-1 rounded-2xl border border-white/20 backdrop-blur-xl h-16">
                            <TabsTrigger value="global" className="rounded-xl px-8 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <ImageIcon className="w-5 h-5 ml-2" />
                                شعار النظام
                            </TabsTrigger>
                            <TabsTrigger value="import" className="rounded-xl px-8 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-300">
                                <Upload className="w-5 h-5 ml-2" />
                                استيراد بيانات (Excel)
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="global">
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            {/* Right Sidebar: Department Selection & Info */}
                            <div className="lg:col-span-1 space-y-6">
                                <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
                                    <CardHeader>
                                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                                            <Building2 className="w-5 h-5 text-blue-600" />
                                            الجهة المحددة
                                        </CardTitle>
                                        <CardDescription>اختر الجهة لتعديل إعداداتها الخاصة.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <ReactSelect
                                            options={departments.map(d => ({
                                                value: String(d.id),
                                                label: d.name + (d.default ? ' (الافتراضية)' : '')
                                            }))}
                                            value={String(selectedDeptId)}
                                            onChange={(val: any) => setSelectedDeptId(Number(val))}
                                        />
                                        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                                            <p className="text-sm font-bold text-blue-900 dark:text-blue-100 text-center">
                                                {departments.find(d => d.id === selectedDeptId)?.name}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Main Content: Logo */}
                            <div className="lg:col-span-3">
                                <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md overflow-hidden">
                                    <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 p-8">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                                <Layout className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-2xl font-black">شعار النظام (لهذه الجهة)</CardTitle>
                                                <CardDescription className="text-lg font-medium">
                                                    تعديل الشعار الذي سيظهر في القائمة الجانبية وصفحة الدخول لجهة:
                                                    <span className="text-blue-600 font-bold mr-1 inline-block">({departments.find(d => d.id === selectedDeptId)?.name})</span>
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="p-10">
                                        <div className="flex flex-col md:flex-row items-center gap-12">
                                            <div className="relative group">
                                                <div className="w-48 h-48 rounded-[2.5rem] bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-2xl overflow-hidden transition-all duration-500 group-hover:scale-[1.02]">
                                                    {deptData.logo ? (
                                                        <img
                                                            src={deptData.logo.startsWith('data:') ? deptData.logo : `/storage/${deptData.logo}`}
                                                            alt="Department Logo"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageIcon className="w-16 h-16 text-slate-400" />
                                                    )}
                                                </div>
                                                <label className="absolute -bottom-4 -right-4 w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-xl transition-all duration-300 hover:scale-110">
                                                    <ImageIcon className="w-5 h-5" />
                                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                                                </label>
                                            </div>

                                            <div className="flex-1 space-y-8">
                                                <div className="p-8 rounded-3xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                                                    <h4 className="text-xl font-black text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                                                        <CheckCircle2 className="w-6 h-6 text-blue-600" />
                                                        تعليمات الهوية:
                                                    </h4>
                                                    <ul className="space-y-3 text-lg font-medium text-blue-800 dark:text-blue-200">
                                                        <li>• هذا الشعار خاص بجهة <strong>{departments.find(d => d.id === selectedDeptId)?.name}</strong> فقط.</li>
                                                        <li>• سيظهر هذا الشعار في صفحة الدخول عند اختيار هذه الجهة، وفي القائمة الجانبية عند تسجيل الدخول بصلاحياتها.</li>
                                                    </ul>
                                                </div>

                                                <Button
                                                    onClick={saveDeptSettings}
                                                    disabled={isLoading}
                                                    className="h-14 px-10 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20 font-black text-lg gap-2"
                                                >
                                                    {isLoading ? <Plus className="animate-spin w-6 h-6" /> : <Save className="w-6 h-6" />}
                                                    حفظ شعار النظام للجهة المختارة
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="import">
                        <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md overflow-hidden">
                            <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 p-8">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-2xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                                        <FileUp className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-2xl font-black">استيراد بيانات من ملف Excel</CardTitle>
                                        <CardDescription className="text-lg font-medium">
                                            رفع ملفات البيانات لتحديث النظام دفعة واحدة.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-10">
                                <div className="max-w-4xl mx-auto space-y-10">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <Label className="text-xl font-bold">ماذا تريد أن تستورد؟</Label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    onClick={() => setImportTarget('personnel')}
                                                    className={`p-6 rounded-3xl border-2 transition-all duration-300 flex flex-col items-center gap-4 ${importTarget === 'personnel'
                                                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                                                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300'
                                                        }`}
                                                >
                                                    <div className={`p-3 rounded-2xl ${importTarget === 'personnel' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                        <Building2 className="w-8 h-8" />
                                                    </div>
                                                    <span className="font-black text-lg">بيانات الأفراد</span>
                                                </button>

                                                <button
                                                    onClick={() => setImportTarget('ledger')}
                                                    className={`p-6 rounded-3xl border-2 transition-all duration-300 flex flex-col items-center gap-4 ${importTarget === 'ledger'
                                                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                                                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300'
                                                        }`}
                                                >
                                                    <div className={`p-3 rounded-2xl ${importTarget === 'ledger' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                        <FileSpreadsheet className="w-8 h-8" />
                                                    </div>
                                                    <span className="font-black text-lg">دفتر </span>
                                                </button>
                                            </div>
                                        </div>

                                        {importTarget === 'ledger' && (
                                            <div className="space-y-4">
                                                <Label className="text-xl font-bold">اختر السجل المراد الرفع إليه:</Label>
                                                <ReactSelect
                                                    options={ledgerDefinitions.map(l => ({
                                                        value: l.id,
                                                        label: l.name
                                                    }))}
                                                    value={selectedLedgerId}
                                                    onChange={(val: any) => setSelectedLedgerId(val)}
                                                    placeholder="اختر الدفتر..."
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-6">
                                        <Label className="text-xl font-bold">ملف البيانات (Excel / CSV)</Label>
                                        <div
                                            className={`relative border-4 border-dashed rounded-[3rem] p-12 transition-all duration-500 text-center group cursor-pointer ${importFile ? 'border-green-500 bg-green-50/30' : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                                                }`}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const file = e.dataTransfer.files[0];
                                                if (file) setImportFile(file);
                                            }}
                                            onClick={() => document.getElementById('excel-upload')?.click()}
                                        >
                                            <input
                                                id="excel-upload"
                                                type="file"
                                                className="hidden"
                                                accept=".xlsx, .xls, .csv"
                                                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                            />

                                            <div className="flex flex-col items-center gap-6">
                                                {importFile ? (
                                                    <>
                                                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-3xl flex items-center justify-center animate-bounce">
                                                            <FileSpreadsheet className="w-10 h-10" />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-black text-green-900 dark:text-green-100">{importFile.name}</p>
                                                            <p className="text-lg text-green-700 dark:text-green-300 mt-2">
                                                                {(importFile.size / 1024).toFixed(2)} KB
                                                            </p>
                                                        </div>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="rounded-xl border-green-200 text-green-700 hover:bg-green-100"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setImportFile(null);
                                                            }}
                                                        >
                                                            <Trash2 className="w-4 h-4 ml-2" />
                                                            إزالة الملف
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                            <Upload className="w-10 h-10" />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">اسحب الملف هنا أو انقر للاختيار</p>
                                                            <p className="text-lg text-slate-500 mt-2">يدعم ملفات .xlsx, .xls, .csv</p>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Import Results Summary */}
                                    {importResult && (
                                        <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 shadow-2xl animate-in zoom-in duration-500">
                                            <div className="flex items-center justify-between mb-8">
                                                <div className="flex items-center gap-4">
                                                    <div className={`p-3 rounded-2xl ${importResult.success ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                        <CheckCircle2 className="w-8 h-8" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-2xl font-black text-slate-900 dark:text-slate-100">نتائج الاستيراد</h4>
                                                        <p className="text-lg text-slate-500 font-medium">{importResult.message}</p>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="sm" onClick={() => setImportResult(null)} className="rounded-xl">إغلاق</Button>
                                            </div>

                                            {importResult.not_found && importResult.not_found.length > 0 && (
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-2 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 text-amber-800 dark:text-amber-200">
                                                        <Settings className="w-5 h-5" />
                                                        <p className="font-bold">تنبيه: تم تخطي {importResult.not_found.length} سجل(ات) لعدم وجودهم في السيستم:</p>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-y-auto p-2">
                                                        {importResult.not_found.map((item, i) => (
                                                            <div key={i} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col gap-2 group hover:border-amber-200 transition-all duration-300">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="w-2 h-2 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
                                                                    <span className="font-black text-slate-800 dark:text-slate-200">{item.id}</span>
                                                                </div>
                                                                <div className="text-sm font-medium text-red-600 dark:text-red-400 mr-5">
                                                                    {item.reason}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex justify-center pt-8">
                                        <Button
                                            onClick={handleImport}
                                            disabled={isImporting || !importFile || (importTarget === 'ledger' && !selectedLedgerId)}
                                            className="h-20 px-16 rounded-[2rem] bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-2xl shadow-blue-500/40 font-black text-2xl gap-4 min-w-[300px] transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:scale-100"
                                        >
                                            {isImporting ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-white/30 border-t-white" />
                                                    جاري الرفع والمعالجة...
                                                </>
                                            ) : (
                                                <>
                                                    <Download className="w-8 h-8" />
                                                    بدء استيراد البيانات
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    {/* Column Order Hint */}
                                    {(importTarget === 'personnel' || (importTarget === 'ledger' && selectedLedgerId)) && (
                                        <div className="p-8 rounded-3xl bg-blue-50/50 dark:bg-blue-900/10 border-2 border-blue-100 dark:border-blue-900/30 animate-in fade-in slide-in-from-top-4 duration-500">
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="p-2 rounded-xl bg-blue-600 text-white">
                                                    <Layout className="w-5 h-5" />
                                                </div>
                                                <h4 className="text-xl font-black text-blue-900 dark:text-blue-100">
                                                    ترتيب الأعمدة المطلوب في ملف Excel:
                                                </h4>
                                            </div>

                                            <div className="flex flex-wrap gap-3">
                                                {importTarget === 'personnel' ? (
                                                    ['م', 'الاسم رباعي', 'رقم الشرطة', 'الدرجة', 'جهة العمل', 'الإدارة', 'المحافظة', 'الرقم القومي', 'تاريخ الميلاد'].map((col, i) => (
                                                        <div key={i} className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm flex items-center gap-2">
                                                            <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                                            <span className="font-bold text-slate-700 dark:text-slate-200">{col}</span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <>
                                                        {ledgerDefinitions.find(l => l.id === selectedLedgerId)?.fields.map((field, i) => (
                                                            <div key={field.id} className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm flex items-center gap-2">
                                                                <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                                                <span className="font-bold text-slate-700 dark:text-slate-200">{field.label}</span>
                                                            </div>
                                                        ))}
                                                    </>
                                                )}
                                            </div>
                                            <p className="mt-4 text-sm text-blue-600 dark:text-blue-400 font-medium">
                                                {importTarget === 'ledger' ? (
                                                    "* يجب أن يحتوي الملف على عمود (الاسم) أو (رقم الشرطة) ليتمكن النظام من التعرف على الشخص."
                                                ) : (
                                                    "* يرجى التأكد من كتابة أسماء الأعمدة في الصف الأول (Header) بنفس الأسماء الموضحة أعلاه."
                                                )}
                                            </p>

                                            {/* Download Template Button */}
                                            <div className="mt-6 flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        let headers: string[] = [];
                                                        let filename = 'نموذج_استيراد.xls';

                                                        if (importTarget === 'personnel') {
                                                            headers = ['الاسم', 'رقم الشرطة', 'الدرجة', 'جهة العمل', 'الإدارة', 'المحافظة', 'الرقم القومي', 'تاريخ الميلاد'];
                                                            filename = 'نموذج_بيانات_الأفراد.xls';
                                                        } else if (importTarget === 'ledger' && selectedLedgerId) {
                                                            const ledger = ledgerDefinitions.find(l => l.id === selectedLedgerId);
                                                            if (ledger) {
                                                                headers = ledger.fields.map((f: any) => f.label);
                                                                filename = `نموذج_${ledger.name}.xls`;
                                                            }
                                                        }

                                                        if (headers.length === 0) return;

                                                        const style = `
                                                            <style>
                                                                table { border-collapse: collapse; width: 100%; }
                                                                th { 
                                                                    background-color: #F8CBAD; 
                                                                    border: 1.5pt solid black; 
                                                                    font-weight: bold; 
                                                                    padding: 8px; 
                                                                    text-align: center;
                                                                    font-family: 'Arial', sans-serif;
                                                                }
                                                                td { 
                                                                    border: 1pt solid black; 
                                                                    padding: 6px; 
                                                                    height: 25px;
                                                                    text-align: center;
                                                                }
                                                                .col-wide { width: 300px; }
                                                                .col-notes { width: 400px; }
                                                                .col-small { width: 50px; }
                                                            </style>
                                                        `;

                                                        const tableHtml = [
                                                            '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">',
                                                            '<head><meta charset="UTF-8">',
                                                            style,
                                                            '<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>',
                                                            '<x:Name>Sheet1</x:Name>',
                                                            '<x:WorksheetOptions><x:DisplayRightToLeft/></x:WorksheetOptions>',
                                                            '</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->',
                                                            '</head>',
                                                            '<body dir="rtl"><table>',
                                                            '<thead><tr>' + headers.map(h => {
                                                                let className = '';
                                                                if (h === 'الاسم' || h.includes('اسم')) className = 'class="col-wide"';
                                                                if (h === 'ملاحظات' || h.includes('ملاحظة')) className = 'class="col-notes"';
                                                                if (h === 'م') className = 'class="col-small"';
                                                                return `<th ${className}>${h}</th>`;
                                                            }).join('') + '</tr></thead>',
                                                            '<tbody>' + Array(20).fill(0).map(() => 
                                                                '<tr>' + headers.map(() => '<td></td>').join('') + '</tr>'
                                                            ).join('') + '</tbody>',
                                                            '</table></body></html>',
                                                        ].join('');

                                                        const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
                                                        const url = URL.createObjectURL(blob);
                                                        const a = document.createElement('a');
                                                        a.href = url;
                                                        a.download = filename;
                                                        a.click();
                                                        URL.revokeObjectURL(url);
                                                    }}
                                                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-base shadow-lg shadow-green-500/30 transition-all duration-200 hover:scale-105"
                                                >
                                                    <Download className="w-5 h-5" />
                                                    تحميل نموذج الاستيراد
                                                </button>
                                            </div>

                                    </div>
                                    )}

                                    <div className="p-8 rounded-3xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30">
                                        <h4 className="text-xl font-black text-amber-900 dark:text-amber-100 mb-4">نصائح هامة:</h4>
                                        <ul className="space-y-3 text-lg font-medium text-amber-800 dark:text-amber-200">
                                            <li>• يجب أن يحتوي الصف الأول في الملف على أسماء الأعمدة (Header Row).</li>
                                            <li>• في حالة استيراد "بيانات الأفراد"، يفضل مطابقة أسماء الأعمدة مع الحقول الأساسية (الاسم، رقم الشرطة، الدرجة الوظيفية، ... إلخ).</li>
                                            <li>• سيقوم النظام بمحاولة مطابقة البيانات تلقائياً، وإذا وجدت أخطاء سيتم تنبيهك.</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}

