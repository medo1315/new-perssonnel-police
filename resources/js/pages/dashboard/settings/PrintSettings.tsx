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
    Signature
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

interface Props {
    departments: Department[];
    defaultDepartment: Department | null;
    systemLogo: string | null;
}

export default function PrintSettings({ departments, defaultDepartment, systemLogo }: Props) {
    const [activeTab, setActiveTab] = useState('global');
    const [selectedDeptId, setSelectedDeptId] = useState<number>(defaultDepartment?.id || departments.find(d => d.default)?.id || departments[0]?.id || 0);
    const [isLoading, setIsLoading] = useState(false);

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

    return (
        <DashboardLayout>
            <Head title="إعدادات الطباعة والنظام" />
            <div className="flex flex-col gap-8 p-6" dir="rtl">
                <PageGradientHeader
                    title="إعدادات النظام والطباعة"
                    description="تخصيص شعار النظام وإعدادات التقارير والطباعة لكل جهة."
                >
                    <div className="flex w-full items-center justify-between gap-6">
                        <div className="flex-1 text-right">
                            <h1 className="text-3xl font-black text-white">إعدادات النظام والطباعة</h1>
                            <p className="mt-2 text-lg font-medium text-blue-100">تخصيص الهوية البصرية وإعدادات المطبوعات الرسمية.</p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/20">
                            <Settings className="w-10 h-10 text-white" />
                        </div>
                    </div>
                </PageGradientHeader>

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

                        {/* Preview Card */}
                        <Card className="border-none shadow-xl bg-slate-50 dark:bg-slate-800 overflow-hidden">
                            <CardHeader className="bg-slate-200/50 dark:bg-slate-700/50 p-4">
                                <CardTitle className="text-lg font-bold flex items-center gap-2">
                                    <Layout className="w-5 h-5 flex-shrink-0" />
                                    معاينة الترويسة
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-2">
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-inner min-h-[200px] flex flex-col scale-[0.85] origin-top">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-16 h-16 border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden">
                                            {deptData.header_right_type === 'image' && deptData.header_right_content ? (
                                                <img src={deptData.header_right_content.startsWith('data:') ? deptData.header_right_content : `/storage/${deptData.header_right_content}`} className="w-full h-full object-cover" />
                                            ) : <span className="text-[8px] text-center">{deptData.header_right_content || 'يمين'}</span>}
                                        </div>
                                        <div className="flex-1 px-2 text-center">
                                            <p className="text-[10px] font-bold leading-tight whitespace-pre-line">
                                                {deptData.header_center_text || 'نص العنوان الأوسط'}
                                            </p>
                                        </div>
                                        <div className="w-16 h-16 border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden">
                                            {deptData.header_left_type === 'image' && deptData.header_left_content ? (
                                                <img src={deptData.header_left_content.startsWith('data:') ? deptData.header_left_content : `/storage/${deptData.header_left_content}`} className="w-full h-full object-cover" />
                                            ) : <span className="text-[8px] text-center">{deptData.header_left_content || 'يسار'}</span>}
                                        </div>
                                    </div>
                                    <div className="mt-12 flex justify-between items-end border-t border-slate-100 pt-6 px-4">
                                        <div className="text-center space-y-1">
                                            <p className="text-[10px] font-bold">{deptData.signatures.right.label}</p>
                                            <div className="h-16 w-24 mx-auto overflow-hidden">
                                                {deptData.signatures.right.image && (
                                                    <img src={deptData.signatures.right.image.startsWith('data:') ? deptData.signatures.right.image : `/storage/${deptData.signatures.right.image}`} className="w-full h-full object-contain" />
                                                )}
                                            </div>
                                            <p className="text-[10px] font-bold">{deptData.signatures.right.name}</p>
                                        </div>
                                        <div className="text-center space-y-1">
                                            <p className="text-[10px] font-bold">{deptData.signatures.left.label}</p>
                                            <div className="h-16 w-24 mx-auto overflow-hidden">
                                                {deptData.signatures.left.image && (
                                                    <img src={deptData.signatures.left.image.startsWith('data:') ? deptData.signatures.left.image : `/storage/${deptData.signatures.left.image}`} className="w-full h-full object-contain" />
                                                )}
                                            </div>
                                            <p className="text-[10px] font-bold">{deptData.signatures.left.name}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content: Tabs */}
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
            </div>
        </DashboardLayout>
    );
}

