import { PageGradientHeader } from '@/components/PageGradientHeader';
import ImageInput from '@/components/ui/addImage';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { router, usePage } from '@inertiajs/react';
import { SharedData } from '@/types';
import {
    ArrowLeft,
    Briefcase,
    ChevronDown,
    IdCard,
    Save,
    User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import { toast } from 'sonner';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { route } from 'ziggy-js';
import {
    formatDetailedAge,
    formatDetailedService,
} from '../contexts/AppContext';
import { formatDateForInput } from '@/lib/utils';

// Mock data - replace with actual data from props or API
const SUB_DEPARTMENTS = [
    'الشرطة المتخصصة',
    'الشرطة الإدارية',
    'الشرطة المرورية',
];
const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

interface SelectOption {
    value: string;
    label: string;
}


export default function AddPersonnel() {
    const {
        ranks = [],
        governates = [],
        departments = [],
        defaultDepartment = null,
    } = usePage<SharedData>().props;
    const handleNavigateBack = () => {
        router.visit(route('persons.index'));
    };
    const [activeTab, setActiveTab] = useState('basic');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // تحويل المصفوفات إلى options لـ react-select
    const rankOptions: SelectOption[] = useMemo(
        () => ranks.map((rank) => ({ value: String(rank.id), label: rank.title })),
        [],
    );
    const departmentOptions: SelectOption[] = useMemo(
        () => departments.map((dept) => ({ value: String(dept.id), label: dept.name })),
        [departments],
    );

    const governorateOptions: SelectOption[] = useMemo(
        () => governates.map((gov) => ({ value: String(gov.id), label: gov.governate_name })),
        [],
    );
    const bloodTypeOptions: SelectOption[] = useMemo(
        () => BLOOD_TYPES.map((type) => ({ value: type, label: type })),
        [],
    );
    const yesNoOptions: SelectOption[] = useMemo(
        () => [
            { value: 'yes', label: 'نعم' },
            { value: 'no', label: 'لا' },
        ],
        [],
    );
    const genderOptions: SelectOption[] = useMemo(
        () => [
            { value: 'male', label: 'ذكر' },
            { value: 'female', label: 'أنثى' },
        ],
        [],
    );
    const religionOptions: SelectOption[] = useMemo(
        () => [
            { value: 'muslim', label: 'مسلم' },
            { value: 'christian', label: 'مسيحي' },
        ],
        [],
    );
    const maritalStatusOptions: SelectOption[] = useMemo(
        () => [
            { value: 'single', label: 'أعزب' },
            { value: 'married', label: 'متزوج' },
            { value: 'married_with_dependents', label: 'متزوج ويعول' },
        ],
        [],
    );

    // البيانات الأساسية
    const [basicInfo, setBasicInfo] = useState({
        name: '',
        rankId: '',
        policeNumber: '',
        excelM: '',
        birthDate: '',
        hireDate: '',
        lastPromotionDate: '',
        lastDecisionNumber: '',
        image: '',
    });

    // Auto-select rank from URL parameter
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const rankParam = urlParams.get('rank');
            if (rankParam) {
                setBasicInfo(prev => ({ ...prev, rankId: rankParam }));
            }
            const departmentParam = urlParams.get('department');
            if (departmentParam) {
                setJobInfo(prev => ({ ...prev, departmentId: departmentParam }));
            }
            const subDepartmentParam = urlParams.get('sub_department');
            if (subDepartmentParam) {
                setJobInfo(prev => ({ ...prev, subDepartmentId: subDepartmentParam }));
            }
        }
    }, []);

    // البيانات الوظيفية
    const [jobInfo, setJobInfo] = useState({
        assignedWork: '',
        departmentId: String(defaultDepartment?.id ?? ''),
        subDepartmentId: '',
        officerCandidateNominee: false,
        batchNumber: '',
        seniority: {
            order: '',
            graduationYear: '',
            additionalField: '',
        },
        insuranceNumber: '',
        confirmationDecisionDate: '',
        firstExtension: false,
        secondExtension: false,
        confirmationDateAfterExtension: '',
        militaryTrustees: false,
        trusteesAppointment: '',
        trusteesBatchNumber: '',
        trusteesSeniority: {
            order: '',
            graduationYear: '',
            additionalField: '',
        },
        trusteesConfirmationDate: '',
        trusteesFirstExtension: false,
        trusteesSecondExtension: false,
        trusteesConfirmationAfterExtension: '',
        jobNotes: '',
        isDriver: false,
    });

    // خيارات الأقسام الفرعية - يجب أن تكون بعد تعريف jobInfo
    const subDepartmentOptions: SelectOption[] = useMemo(() => {
        // البحث عن الجهة المختارة
        const selectedDepartment = departments.find(
            (dept) => String(dept.id) === String(jobInfo.departmentId)
        );
        const subDepartments = selectedDepartment?.sub_departments ?? [];
        if (subDepartments.length) {
            return subDepartments.map((subDept) => ({
                value: String(subDept.id),
                label: subDept.full_name || subDept.name,
            }));
        }
        return [];
    }, [departments, jobInfo.departmentId]);

    // البيانات الشخصية
    const [personalInfo, setPersonalInfo] = useState({
        nationalId: '',
        motherName: '',
        birthPlace: '',
        governorateId: '',
        gender: 'male' as 'male' | 'female',
        religion: 'muslim' as 'muslim' | 'christian',
        maritalStatus: 'single' as
            | 'single'
            | 'married'
            | 'married_with_dependents',
        childrenCount: 0,
        phone1: '',
        phone2: '',
        bloodType: '',
        detailedAddress: '',
        idCardImage: '',
        licenseImage: '',
        licenseStartDate: '',
        licenseExpiryDate: '',
    });

    const handleImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
        type: 'personal' | 'id',
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (type === 'personal') {
                    setBasicInfo({
                        ...basicInfo,
                        image: reader.result as string,
                    });
                } else {
                    setPersonalInfo({
                        ...personalInfo,
                        idCardImage: reader.result as string,
                    });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Map snake_case field names to their tabs
    const fieldToTabMap: Record<string, string> = {
        name: 'basic',
        rank_id: 'basic',
        rank: 'basic',
        police_number: 'basic',
        excel_m: 'basic',
        birth_date: 'basic',
        hire_date: 'basic',
        last_promotion_date: 'basic',
        last_decision_number: 'basic',
        image: 'basic',
        assigned_work: 'job',
        department_id: 'job',
        department: 'job',
        sub_department_id: 'job',
        sub_department: 'job',
        officer_candidate_nominee: 'job',
        batch_number: 'job',
        seniority_order: 'job',
        seniority_graduation_year: 'job',
        insurance_number: 'job',
        confirmation_decision_date: 'job',
        first_extension: 'job',
        second_extension: 'job',
        military_trustees: 'job',
        trustees_appointment: 'job',
        trustees_batch_number: 'job',
        trustees_confirmation_date: 'job',
        trustees_first_extension: 'job',
        trustees_second_extension: 'job',
        trustees_confirmation_after_extension: 'job',
        trustees_seniority_order: 'job',
        trustees_seniority_graduation_year: 'job',
        trustees_seniority_additional_field: 'job',
        is_driver: 'job',
        job_notes: 'job',
        national_id: 'personal',
        mother_name: 'personal',
        birth_place: 'personal',
        governorate_id: 'personal',
        governorate: 'personal',
        gender: 'personal',
        religion: 'personal',
        marital_status: 'personal',
        children_count: 'personal',
        phone1: 'personal',
        phone2: 'personal',
        blood_type: 'personal',
        detailed_address: 'personal',
        id_card_image: 'personal',
        license_image: 'personal',
        license_start_date: 'personal',
        license_expiry_date: 'personal',
    };

    const handleSubmit = () => {
        // Clear previous errors
        setErrors({});

        // Validate required fields
        if (!basicInfo.name) {
            toast.error('الرجاء ملء حقل الاسم');
            return;
        }

        const today = formatDateForInput(new Date());
        const newErrors: Record<string, string> = {};

        if (basicInfo.birthDate && basicInfo.birthDate > today) {
            newErrors.birth_date = 'خطأ في التاريخ';
        }

        if (basicInfo.hireDate && basicInfo.hireDate > today) {
            newErrors.hire_date = 'خطأ في التاريخ';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setActiveTab('basic');
            toast.error('برجاء تصحيح أخطاء التاريخ');
            return;
        }

        // Convert camelCase to snake_case (including nested objects)
        const convertToSnakeCase = (obj: any): any => {
            const result: any = {};
            for (const key in obj) {
                const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
                const value = obj[key];

                // Handle nested objects
                if (value && typeof value === 'object' && !Array.isArray(value)) {
                    const nestedConverted = convertToSnakeCase(value);
                    for (const nestedKey in nestedConverted) {
                        result[`${snakeKey}_${nestedKey}`] = nestedConverted[nestedKey];
                    }
                } else {
                    result[snakeKey] = value;
                }
            }
            return result;
        };

        // Submit data to backend
        const formData = {
            ...convertToSnakeCase(basicInfo),
            ...convertToSnakeCase(jobInfo),
            ...convertToSnakeCase(personalInfo),
        };

        router.post(
            route('personnel.store'),
            formData,
            {
                onSuccess: () => {
                    toast.success('تم إضافة الفرد بنجاح');
                },
                onError: (backendErrors: any) => {
                    const errorMessages: Record<string, string> = {};
                    let firstErrorTab = 'basic';

                    // Process errors from backend
                    for (const [field, message] of Object.entries(backendErrors)) {
                        errorMessages[field] = Array.isArray(message) ? message[0] : String(message);

                        // Find the tab for this field
                        if (fieldToTabMap[field]) {
                            firstErrorTab = fieldToTabMap[field];
                        }
                    }

                    console.log('📍 Errors Mapped to Tabs:', errorMessages);
                    setErrors(errorMessages);
                    setActiveTab(firstErrorTab);
                    toast.error('يرجى تصحيح الأخطاء المشار إليها');
                },
            }
        );
    };

    // التحقق من اكتمال كل قسم
    const isBasicInfoComplete = basicInfo.name;
    const isJobInfoComplete = jobInfo.subDepartmentId && jobInfo.assignedWork;
    const isPersonalInfoComplete =
        personalInfo.nationalId && personalInfo.phone1;

    return (
        <DashboardLayout>
            <div className="space-y-6" dir="rtl">
                <PageGradientHeader
                    title="إضافة فرد جديد"
                    description="إضافة بيانات فرد جديد إلى النظام"
                    pageInfo={{
                        title: 'إضافة فرد جديد',
                        description: 'تُستخدم هذه الصفحة لإدراج بيانات فرد جديد إلى قوة النظام. يتم تقسيم البيانات إلى ثلاثة أقسام لتسهيل الإدخال: المعلومات الأساسية، البيانات الوظيفية، والبيانات الشخصية.',
                        sections: [
                            {
                                title: 'المعلومات الأساسية',
                                icon: '👤',
                                items: [
                                    'تشمل البيانات الضرورية مثل الاسم، الدرجة، رقم الشرطة وتواريخ الميلاد والتعيين.',
                                    'يمكن رفع الصورة الشخصية للفرد من هنا.',
                                ]
                            },
                            {
                                title: 'البيانات الوظيفية',
                                icon: '💼',
                                items: [
                                    'تحدد الموقع الوظيفي: الجهة الأساسية والجهة الفرعية.',
                                    'تشمل بيانات الأقدمية، التعيين، التمديدات الوظيفية وملاحظات العمل.',
                                ]
                            },
                            {
                                title: 'البيانات الشخصية',
                                icon: '📝',
                                items: [
                                    'تشمل الرقم القومي، الحالة الاجتماعية، فصيلة الدم وأرقام الهواتف.',
                                    'يمكن هنا إضافة مرفقات الهوية مثل صورة البطاقة الشخصية وصورة الرخصة إن وجدت.',
                                ]
                            }
                        ],
                        tips: [
                            'تأكد من إكمال الحقول الإجبارية (المميزة بنجمة حمراء) قبل حفظ البيانات.',
                            'عند اكتمال بيانات أي تبويب، ستظهر شارة "مكتمل" باللون الأخضر بجانب اسمه.'
                        ]
                    }}
                />

                <Card className="border-0 bg-white shadow-xl dark:bg-slate-800">
                    <CardContent className="p-6">
                        {errors.error && (
                            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/30">
                                <div className="flex items-center gap-3 text-red-800 dark:text-red-200">
                                    <div className="rounded-full bg-red-100 p-1 dark:bg-red-800">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                    </div>
                                    <p className="text-sm font-medium">{errors.error}</p>
                                </div>
                            </div>
                        )}
                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            dir="rtl"
                            className="w-full"
                        >
                            <TabsList className="mb-6 grid h-16 w-full grid-cols-3 rounded-xl bg-slate-100 p-2 shadow-sm dark:bg-slate-900">
                                <TabsTrigger
                                    value="basic"
                                    className="flex h-full flex-row-reverse items-center justify-center gap-2 rounded-lg text-base text-slate-700 transition-all data-[state=active]:bg-white data-[state=active]:shadow-md dark:text-white dark:data-[state=active]:bg-slate-800"
                                >
                                    <User className="h-4 w-4 text-blue-600 dark:text-blue-200" />
                                    <div className="flex flex-col items-center gap-1 text-center">
                                        <span className="text-sm md:text-base">
                                            المعلومات الأساسية
                                        </span>
                                        {isBasicInfoComplete && (
                                            <Badge className="bg-green-500 px-2 py-0.5 text-[11px] text-white">
                                                مكتمل
                                            </Badge>
                                        )}
                                    </div>
                                </TabsTrigger>
                                <TabsTrigger
                                    value="job"
                                    className="flex h-full flex-row-reverse items-center justify-center gap-2 rounded-lg text-base text-slate-700 transition-all data-[state=active]:bg-white data-[state=active]:shadow-md dark:text-white dark:data-[state=active]:bg-slate-800"
                                >
                                    <Briefcase className="h-4 w-4 text-purple-600 dark:text-purple-200" />
                                    <div className="flex flex-col items-center gap-1 text-center">
                                        <span className="text-sm md:text-base">
                                            البيانات الوظيفية
                                        </span>
                                        {isJobInfoComplete && (
                                            <Badge className="bg-green-500 px-2 py-0.5 text-[11px] text-white">
                                                مكتمل
                                            </Badge>
                                        )}
                                    </div>
                                </TabsTrigger>
                                <TabsTrigger
                                    value="personal"
                                    className="flex h-full flex-row-reverse items-center justify-center gap-2 rounded-lg text-base text-slate-700 transition-all data-[state=active]:bg-white data-[state=active]:shadow-md dark:text-white dark:data-[state=active]:bg-slate-800"
                                >
                                    <IdCard className="h-4 w-4 text-rose-600 dark:text-rose-200" />
                                    <div className="flex flex-col items-center gap-1 text-center">
                                        <span className="text-sm md:text-base">
                                            البيانات الشخصية
                                        </span>
                                        {isPersonalInfoComplete && (
                                            <Badge className="bg-green-500 px-2 py-0.5 text-[11px] text-white">
                                                مكتمل
                                            </Badge>
                                        )}
                                    </div>
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent
                                value="basic"
                                className="mt-6 space-y-6"
                            >
                                <div className="space-y-6">
                                    <ImageInput
                                        id="personal-image"
                                        existingImage={basicInfo.image}
                                        editable={true}
                                        label="الصورة الشخصية"
                                        onImageChange={(_file: File, base64: string) =>
                                            setBasicInfo({
                                                ...basicInfo,
                                                image: base64,
                                            })
                                        }
                                    />

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="name"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                الاسم{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>
                                            <Input
                                                id="name"
                                                value={basicInfo.name}
                                                onChange={(e) =>
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        name: e.target.value,
                                                    })
                                                }
                                                placeholder="أدخل الاسم الكامل"
                                                dir="rtl"
                                                className={`h-12 ${errors.name ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="rank"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                الدرجة
                                            </Label>
                                            <Select
                                                value={basicInfo.rankId}
                                                options={rankOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        rankId: value,
                                                    })
                                                }
                                                placeholder="اختر الدرجة"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.rank_id || errors.rank ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.rank_id || errors.rank ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {(errors.rank_id || errors.rank) && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.rank_id || errors.rank}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="policeNumber"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                رقم الشرطة
                                            </Label>
                                            <Input
                                                id="policeNumber"
                                                value={basicInfo.policeNumber}
                                                onChange={(e) =>
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        policeNumber:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="مثال: 123456 أو م123456"
                                                dir="rtl"
                                                className={`h-12 ${errors.police_number ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.police_number && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.police_number}
                                                </p>
                                            )}
                                        </div>


                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="birthDate"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                تاريخ الميلاد
                                            </Label>
                                            <MyDatePicker
                                                value={basicInfo.birthDate}
                                                onChange={(date) => {
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        birthDate: date,
                                                    });
                                                    const today = formatDateForInput(new Date());
                                                    if (date && date > today) {
                                                        setErrors(prev => ({ ...prev, birth_date: 'خطأ في التاريخ' }));
                                                    } else {
                                                        setErrors(prev => {
                                                            const newErrors = { ...prev };
                                                            delete newErrors.birth_date;
                                                            return newErrors;
                                                        });
                                                    }
                                                }}
                                                className={`${errors.birth_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                            />
                                            {errors.birth_date && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.birth_date}
                                                </p>
                                            )}
                                            {basicInfo.birthDate && !errors.birth_date && (
                                                <div className="mt-2 flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className="border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 px-4 py-2 text-sm font-medium text-blue-800"
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <User className="h-4 w-4" />
                                                            العمر:{' '}
                                                            {formatDetailedAge(
                                                                basicInfo.birthDate,
                                                            )}
                                                        </span>
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="hireDate"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                تاريخ التعيين
                                            </Label>
                                            <MyDatePicker
                                                value={basicInfo.hireDate}
                                                onChange={(date) => {
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        hireDate: date,
                                                    });
                                                    const today = formatDateForInput(new Date());
                                                    if (date && date > today) {
                                                        setErrors(prev => ({ ...prev, hire_date: 'خطأ في التاريخ' }));
                                                    } else {
                                                        setErrors(prev => {
                                                            const newErrors = { ...prev };
                                                            delete newErrors.hire_date;
                                                            return newErrors;
                                                        });
                                                    }
                                                }}
                                                className={`${errors.hire_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                            />
                                            {errors.hire_date && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.hire_date}
                                                </p>
                                            )}
                                            {basicInfo.hireDate && !errors.hire_date && (
                                                <div className="mt-2 flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className="border border-green-200 bg-gradient-to-r from-green-50 to-green-100 px-4 py-2 text-sm font-medium text-green-800"
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <Briefcase className="h-4 w-4" />
                                                            سنة الخدمة :{' '}
                                                            {formatDetailedService(
                                                                basicInfo.hireDate,
                                                            )}
                                                        </span>
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="lastPromotionDate"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                تاريخ آخر ترقية
                                            </Label>
                                            <MyDatePicker
                                                value={basicInfo.lastPromotionDate}
                                                onChange={(date) => {
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        lastPromotionDate: date,
                                                    });
                                                }}
                                                className={`${errors.last_promotion_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                            />
                                            {errors.last_promotion_date && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.last_promotion_date}
                                                </p>
                                            )}
                                            <p className="text-xs text-slate-500 mt-1">
                                                اتركه فارغاً إذا لم يسبق له الترقية (سيتم استخدام تاريخ التعيين)
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="lastDecisionNumber"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                رقم آخر قرار
                                            </Label>
                                            <Input
                                                id="lastDecisionNumber"
                                                value={basicInfo.lastDecisionNumber}
                                                onChange={(e) =>
                                                    setBasicInfo({
                                                        ...basicInfo,
                                                        lastDecisionNumber: e.target.value,
                                                    })
                                                }
                                                placeholder="أدخل رقم آخر قرار"
                                                dir="rtl"
                                                className={`h-12 ${errors.last_decision_number ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.last_decision_number && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.last_decision_number}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="job" className="mt-6 space-y-6">
                                <div className="space-y-6">
                                    <Collapsible defaultOpen>
                                        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-4 transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:hover:bg-slate-600">
                                            <h3 className="text-lg text-slate-800 dark:text-slate-200">
                                                معلومات العمل الأساسية
                                            </h3>
                                            <ChevronDown className="h-5 w-5 transition-transform" />
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="mt-4 space-y-4">
                                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="department"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        الجهة الأساسية
                                                    </Label>
                                                    <Select
                                                        id="department"
                                                        value={jobInfo.departmentId}
                                                        options={departmentOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                departmentId: value,
                                                                subDepartmentId: '',
                                                            })
                                                        }
                                                        placeholder="الجهة الأساسية"
                                                        styles={{
                                                            control: (base: any) => ({
                                                                ...base,
                                                                borderColor: errors.department_id || errors.department ? '#ef4444' : base.borderColor,
                                                                borderWidth: errors.department_id || errors.department ? '2px' : base.borderWidth,
                                                            }),
                                                        }}
                                                    />
                                                    {(errors.department_id || errors.department) && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.department_id || errors.department}
                                                        </p>
                                                    )}
                                                    <input
                                                        type="hidden"
                                                        name="department_id"
                                                        value={jobInfo.departmentId}
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="subDepartment"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        الجهة الفرعية
                                                    </Label>
                                                    <Select
                                                        value={jobInfo.subDepartmentId || ''}
                                                        options={subDepartmentOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                subDepartmentId:
                                                                    value,
                                                            })
                                                        }
                                                        placeholder="اختر الجهة الفرعية"
                                                        styles={{
                                                            control: (base: any) => ({
                                                                ...base,
                                                                borderColor: errors.sub_department_id ? '#ef4444' : base.borderColor,
                                                                borderWidth: errors.sub_department_id ? '2px' : base.borderWidth,
                                                            }),
                                                        }}
                                                    />
                                                    {errors.sub_department_id && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.sub_department_id}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="assignedWork"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        العمل المسند
                                                    </Label>
                                                    <Input
                                                        id="assignedWork"
                                                        value={
                                                            jobInfo.assignedWork
                                                        }
                                                        onChange={(e) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                assignedWork:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="أدخل العمل المسند"
                                                        dir="rtl"
                                                        className={`h-12 ${errors.assigned_work ? 'border-red-500 border-2' : ''}`}
                                                    />
                                                    {errors.assigned_work && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.assigned_work}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="batchNumber"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        رقم الدفعة
                                                    </Label>
                                                    <Input
                                                        id="batchNumber"
                                                        value={
                                                            jobInfo.batchNumber
                                                        }
                                                        onChange={(e) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                batchNumber:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        dir="rtl"
                                                        className={`h-12 ${errors.batch_number ? 'border-red-500 border-2' : ''}`}
                                                    />
                                                    {errors.batch_number && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.batch_number}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="insuranceNumber"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        الرقم التأميني
                                                    </Label>
                                                    <Input
                                                        id="insuranceNumber"
                                                        value={
                                                            jobInfo.insuranceNumber
                                                        }
                                                        onChange={(e) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                insuranceNumber:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        dir="rtl"
                                                        className={`h-12 ${errors.insurance_number ? 'border-red-500 border-2' : ''}`}
                                                    />
                                                    {errors.insurance_number && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.insurance_number}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="confirmationDecisionDate"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        تاريخ قرار التثبيت
                                                    </Label>
                                                    <MyDatePicker
                                                        value={
                                                            jobInfo.confirmationDecisionDate
                                                        }
                                                        onChange={(date) =>
                                                            setJobInfo({
                                                                ...jobInfo,
                                                                confirmationDecisionDate: date,
                                                            })
                                                        }
                                                        className={`${errors.confirmation_decision_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                                    />
                                                    {errors.confirmation_decision_date && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.confirmation_decision_date}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="officerCandidate"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        مرشح كادر ضباط
                                                    </Label>
                                                    <Select
                                                        value={jobInfo.officerCandidateNominee ? 'yes' : 'no'}
                                                        options={yesNoOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value) =>
                                                            setJobInfo((prev) => ({
                                                                ...prev,
                                                                officerCandidateNominee:
                                                                    value === 'yes',
                                                            }))
                                                        }
                                                        placeholder="اختر"
                                                        styles={{
                                                            control: (base: any) => ({
                                                                ...base,
                                                                borderColor: errors.officer_candidate_nominee ? '#ef4444' : base.borderColor,
                                                                borderWidth: errors.officer_candidate_nominee ? '2px' : base.borderWidth,
                                                            }),
                                                        }}
                                                    />
                                                    {errors.officer_candidate_nominee && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.officer_candidate_nominee}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="isDriver"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        سائق
                                                    </Label>
                                                    <Select
                                                        value={jobInfo.isDriver ? 'yes' : 'no'}
                                                        options={yesNoOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value: string) =>
                                                            setJobInfo((prev) => ({
                                                                ...prev,
                                                                isDriver:
                                                                    value === 'yes',
                                                            }))
                                                        }
                                                        placeholder="اختر"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="firstExtension"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        مد فترة أولى
                                                    </Label>
                                                    <Select
                                                        value={jobInfo.firstExtension ? 'yes' : 'no'}
                                                        options={yesNoOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value) =>
                                                            setJobInfo((prev) => ({
                                                                ...prev,
                                                                firstExtension:
                                                                    value === 'yes',
                                                            }))
                                                        }
                                                        placeholder="اختر"
                                                        styles={{
                                                            control: (base: any) => ({
                                                                ...base,
                                                                borderColor: errors.first_extension ? '#ef4444' : base.borderColor,
                                                                borderWidth: errors.first_extension ? '2px' : base.borderWidth,
                                                            }),
                                                        }}
                                                    />
                                                    {errors.first_extension && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.first_extension}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="secondExtension"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        مد فترة ثانية
                                                    </Label>
                                                    <Select
                                                        value={jobInfo.secondExtension ? 'yes' : 'no'}
                                                        options={yesNoOptions}
                                                        className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                        onChange={(value) =>
                                                            setJobInfo((prev) => {
                                                                const isYes =
                                                                    value === 'yes';
                                                                return {
                                                                    ...prev,
                                                                    secondExtension:
                                                                        isYes,
                                                                    confirmationDateAfterExtension:
                                                                        isYes
                                                                            ? prev.confirmationDateAfterExtension
                                                                            : '',
                                                                };
                                                            })
                                                        }
                                                        placeholder="اختر"
                                                        styles={{
                                                            control: (base: any) => ({
                                                                ...base,
                                                                borderColor: errors.second_extension ? '#ef4444' : base.borderColor,
                                                                borderWidth: errors.second_extension ? '2px' : base.borderWidth,
                                                            }),
                                                        }}
                                                    />
                                                    {errors.second_extension && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.second_extension}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {jobInfo.secondExtension && (
                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="confirmationAfterExtension"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        تاريخ التثبيت بعد المد
                                                    </Label>
                                                    <MyDatePicker
                                                        value={
                                                            jobInfo.confirmationDateAfterExtension
                                                        }
                                                        onChange={(date) =>
                                                            setJobInfo(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    confirmationDateAfterExtension: date,
                                                                }),
                                                            )
                                                        }
                                                    />
                                                </div>
                                            )}
                                        </CollapsibleContent>
                                    </Collapsible>

                                    <Collapsible>
                                        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-4 transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:hover:bg-slate-600">
                                            <h3 className="text-lg text-slate-800 dark:text-slate-200">
                                                أمناء عسكريين
                                            </h3>
                                            <ChevronDown className="h-5 w-5 transition-transform" />
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="mt-4 space-y-4">
                                            <div className="space-y-2">
                                                <Label
                                                    htmlFor="militaryTrustees"
                                                    className="text-base text-slate-700 dark:text-slate-200"
                                                >
                                                    أمناء عسكريين
                                                </Label>
                                                <Select
                                                    value={jobInfo.militaryTrustees ? 'yes' : 'no'}
                                                    options={yesNoOptions}
                                                    className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                    onChange={(value) =>
                                                        setJobInfo((prev) => ({
                                                            ...prev,
                                                            militaryTrustees:
                                                                value === 'yes',
                                                        }))
                                                    }
                                                    placeholder="اختر"
                                                    styles={{
                                                        control: (base: any) => ({
                                                            ...base,
                                                            borderColor: errors.military_trustees ? '#ef4444' : base.borderColor,
                                                            borderWidth: errors.military_trustees ? '2px' : base.borderWidth,
                                                        }),
                                                    }}
                                                />
                                                {errors.military_trustees && (
                                                    <p className="text-sm text-red-500 mt-1">
                                                        {errors.military_trustees}
                                                    </p>
                                                )}
                                            </div>

                                            {jobInfo.militaryTrustees && (
                                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                                    <div className="space-y-2 md:col-span-2">
                                                        <Label
                                                            htmlFor="trusteesAppointment"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            تعيين أمناء
                                                        </Label>
                                                        <Input
                                                            id="trusteesAppointment"
                                                            value={
                                                                jobInfo.trusteesAppointment
                                                            }
                                                            onChange={(e) =>
                                                                setJobInfo({
                                                                    ...jobInfo,
                                                                    trusteesAppointment:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                            placeholder="أدخل تعيين الأمناء"
                                                            dir="rtl"
                                                            className="h-12"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="trusteesBatchNumber"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            رقم دفعة أمناء
                                                        </Label>
                                                        <Input
                                                            id="trusteesBatchNumber"
                                                            type="number"
                                                            value={
                                                                jobInfo.trusteesBatchNumber
                                                            }
                                                            onChange={(e) =>
                                                                setJobInfo({
                                                                    ...jobInfo,
                                                                    trusteesBatchNumber:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                            placeholder="أدخل رقم دفعة الأمناء"
                                                            dir="rtl"
                                                            className="h-12"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="trusteesSeniorityOrder"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            أقدمية أمناء
                                                        </Label>
                                                        <Input
                                                            id="trusteesSeniorityOrder"
                                                            type="number"
                                                            value={
                                                                jobInfo
                                                                    .trusteesSeniority
                                                                    .order
                                                            }
                                                            onChange={(e) =>
                                                                setJobInfo({
                                                                    ...jobInfo,
                                                                    trusteesSeniority:
                                                                    {
                                                                        ...jobInfo.trusteesSeniority,
                                                                        order: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                            placeholder="أدخل ترتيب الأقدمية"
                                                            dir="rtl"
                                                            className="h-12"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="trusteesConfirmationDate"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            تاريخ تثبيت أمناء
                                                        </Label>
                                                        <MyDatePicker
                                                            value={
                                                                jobInfo.trusteesConfirmationDate
                                                            }
                                                            onChange={(date) =>
                                                                setJobInfo({
                                                                    ...jobInfo,
                                                                    trusteesConfirmationDate: date,
                                                                })
                                                            }
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="trusteesFirstExtension"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            مد فترة أولى
                                                        </Label>
                                                        <Select
                                                            value={jobInfo.trusteesFirstExtension ? 'yes' : 'no'}
                                                            options={yesNoOptions}
                                                            onChange={(value) =>
                                                                setJobInfo((prev) => {
                                                                    const isYes =
                                                                        value === 'yes';
                                                                    const updated = {
                                                                        ...prev,
                                                                        trusteesFirstExtension:
                                                                            isYes,
                                                                    };
                                                                    if (
                                                                        !isYes &&
                                                                        !prev.trusteesSecondExtension
                                                                    ) {
                                                                        updated.trusteesConfirmationAfterExtension =
                                                                            '';
                                                                    }
                                                                    return updated;
                                                                })
                                                            }
                                                            placeholder="اختر"
                                                            styles={{
                                                                control: (base: any) => ({
                                                                    ...base,
                                                                    borderColor: errors.trustees_first_extension ? '#ef4444' : base.borderColor,
                                                                    borderWidth: errors.trustees_first_extension ? '2px' : base.borderWidth,
                                                                }),
                                                            }}
                                                        />
                                                        {errors.trustees_first_extension && (
                                                            <p className="text-sm text-red-500 mt-1">
                                                                {errors.trustees_first_extension}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="trusteesSecondExtension"
                                                            className="text-base text-slate-700 dark:text-slate-200"
                                                        >
                                                            مد فترة ثانية
                                                        </Label>
                                                        <Select
                                                            value={jobInfo.trusteesSecondExtension ? 'yes' : 'no'}
                                                            options={yesNoOptions}
                                                            onChange={(value) =>
                                                                setJobInfo((prev) => {
                                                                    const isYes =
                                                                        value === 'yes';
                                                                    const updated = {
                                                                        ...prev,
                                                                        trusteesSecondExtension:
                                                                            isYes,
                                                                    };
                                                                    if (
                                                                        !isYes &&
                                                                        !prev.trusteesFirstExtension
                                                                    ) {
                                                                        updated.trusteesConfirmationAfterExtension =
                                                                            '';
                                                                    }
                                                                    return updated;
                                                                })
                                                            }
                                                            placeholder="اختر"
                                                            styles={{
                                                                control: (base: any) => ({
                                                                    ...base,
                                                                    borderColor: errors.trustees_second_extension ? '#ef4444' : base.borderColor,
                                                                    borderWidth: errors.trustees_second_extension ? '2px' : base.borderWidth,
                                                                }),
                                                            }}
                                                        />
                                                        {errors.trustees_second_extension && (
                                                            <p className="text-sm text-red-500 mt-1">
                                                                {errors.trustees_second_extension}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {jobInfo.trusteesSecondExtension && (
                                                        <div className="space-y-2 md:col-span-2">
                                                            <Label
                                                                htmlFor="trusteesConfirmationAfterExtension"
                                                                className="text-base text-slate-700 dark:text-slate-200"
                                                            >
                                                                تاريخ التثبيت
                                                                بعد المد
                                                            </Label>
                                                            <MyDatePicker
                                                                value={
                                                                    jobInfo.trusteesConfirmationAfterExtension
                                                                }
                                                                onChange={(date) =>
                                                                    setJobInfo(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            trusteesConfirmationAfterExtension: date,
                                                                        }),
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </CollapsibleContent>
                                    </Collapsible>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="jobNotes"
                                            className="text-base text-slate-700 dark:text-slate-200"
                                        >
                                            ملاحظات عامة
                                        </Label>
                                        <Textarea
                                            id="jobNotes"
                                            value={jobInfo.jobNotes}
                                            onChange={(e) =>
                                                setJobInfo({
                                                    ...jobInfo,
                                                    jobNotes: e.target.value,
                                                })
                                            }
                                            placeholder="أدخل أي ملاحظات..."
                                            dir="rtl"
                                            rows={4}
                                            className="resize-none"
                                        />
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent
                                value="personal"
                                className="mt-6 space-y-6"
                            >
                                <div className="space-y-6">
                                    <ImageInput
                                        id="id-card-image"
                                        isRectangular={true}
                                        existingImage={personalInfo.idCardImage}
                                        editable={true}
                                        label="صورة البطاقة الشخصية"
                                        onImageChange={(_file: File, base64: string) =>
                                            setPersonalInfo({
                                                ...personalInfo,
                                                idCardImage: base64,
                                            })
                                        }
                                    />

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="nationalId"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                الرقم القومي
                                            </Label>
                                            <Input
                                                id="nationalId"
                                                value={personalInfo.nationalId}
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        nationalId:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="14 رقم"
                                                dir="rtl"
                                                maxLength={14}
                                                className={`h-12 ${errors.national_id ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.national_id && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.national_id}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="motherName"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                اسم الأم
                                            </Label>
                                            <Input
                                                id="motherName"
                                                value={personalInfo.motherName}
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        motherName:
                                                            e.target.value,
                                                    })
                                                }
                                                dir="rtl"
                                                className={`h-12 ${errors.mother_name ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.mother_name && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.mother_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="birthPlace"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                محل الميلاد
                                            </Label>
                                            <Input
                                                id="birthPlace"
                                                value={personalInfo.birthPlace}
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        birthPlace:
                                                            e.target.value,
                                                    })
                                                }
                                                dir="rtl"
                                                className={`h-12 ${errors.birth_place ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.birth_place && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.birth_place}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="governorate"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                المحافظة
                                            </Label>
                                            <Select
                                                value={personalInfo.governorateId}
                                                options={governorateOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        governorateId: value,
                                                    })
                                                }
                                                placeholder="اختر المحافظة"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.governorate_id || errors.governorate ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.governorate_id || errors.governorate ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {(errors.governorate_id || errors.governorate) && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.governorate_id || errors.governorate}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="gender"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                النوع
                                            </Label>
                                            <Select
                                                value={personalInfo.gender}
                                                options={genderOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        gender: value as 'male' | 'female',
                                                    })
                                                }
                                                placeholder="اختر"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.gender ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.gender ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {errors.gender && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.gender}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="religion"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                الديانة
                                            </Label>
                                            <Select
                                                value={personalInfo.religion}
                                                options={religionOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        religion: value as 'muslim' | 'christian',
                                                    })
                                                }
                                                placeholder="اختر"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.religion ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.religion ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {errors.religion && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.religion}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="maritalStatus"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                الحالة الاجتماعية
                                            </Label>
                                            <Select
                                                value={personalInfo.maritalStatus}
                                                options={maritalStatusOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        maritalStatus: value as 'single' | 'married' | 'married_with_dependents',
                                                    })
                                                }
                                                placeholder="اختر"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.marital_status ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.marital_status ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {errors.marital_status && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.marital_status}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="childrenCount"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                عدد الأبناء
                                            </Label>
                                            <Input
                                                id="childrenCount"
                                                type="number"
                                                min="0"
                                                value={
                                                    personalInfo.childrenCount
                                                }
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        childrenCount: Number(
                                                            e.target.value,
                                                        ),
                                                    })
                                                }
                                                className={`h-12 ${errors.children_count ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.children_count && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.children_count}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="bloodType"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                فصيلة الدم
                                            </Label>
                                            <Select
                                                value={personalInfo.bloodType}
                                                options={bloodTypeOptions}
                                                className="border border-slate-200 dark:border-slate-800 border-2 rounded-2xl"
                                                onChange={(value) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        bloodType: value,
                                                    })
                                                }
                                                placeholder="اختر فصيلة الدم"
                                                styles={{
                                                    control: (base: any) => ({
                                                        ...base,
                                                        borderColor: errors.blood_type ? '#ef4444' : base.borderColor,
                                                        borderWidth: errors.blood_type ? '2px' : base.borderWidth,
                                                    }),
                                                }}
                                            />
                                            {errors.blood_type && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.blood_type}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="phone1"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                رقم التليفون 1
                                            </Label>
                                            <Input
                                                id="phone1"
                                                type="tel"
                                                value={personalInfo.phone1}
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        phone1: e.target.value,
                                                    })
                                                }
                                                dir="rtl"
                                                className={`h-12 ${errors.phone1 ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.phone1 && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.phone1}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="phone2"
                                                className="text-base text-slate-700 dark:text-slate-200"
                                            >
                                                رقم التليفون 2
                                            </Label>
                                            <Input
                                                id="phone2"
                                                type="tel"
                                                value={personalInfo.phone2}
                                                onChange={(e) =>
                                                    setPersonalInfo({
                                                        ...personalInfo,
                                                        phone2: e.target.value,
                                                    })
                                                }
                                                dir="rtl"
                                                className={`h-12 ${errors.phone2 ? 'border-red-500 border-2' : ''}`}
                                            />
                                            {errors.phone2 && (
                                                <p className="text-sm text-red-500 mt-1">
                                                    {errors.phone2}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="detailedAddress"
                                            className="text-base text-slate-700 dark:text-slate-200"
                                        >
                                            العنوان تفصيلاً
                                        </Label>
                                        <Textarea
                                            id="detailedAddress"
                                            value={personalInfo.detailedAddress}
                                            onChange={(e) =>
                                                setPersonalInfo({
                                                    ...personalInfo,
                                                    detailedAddress:
                                                        e.target.value,
                                                })
                                            }
                                            placeholder="أدخل العنوان بالتفصيل"
                                            dir="rtl"
                                            rows={3}
                                            className={`resize-none ${errors.detailed_address ? 'border-red-500 border-2' : ''}`}
                                        />
                                        {errors.detailed_address && (
                                            <p className="text-sm text-red-500 mt-1">
                                                {errors.detailed_address}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700 dark:bg-slate-800/50">
                                        <h3 className="mb-6 flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-slate-200">
                                            <IdCard className="h-5 w-5 text-blue-500" />
                                            بيانات الرخصة
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                                            <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="licenseStartDate"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        تاريخ بداية الرخصة
                                                    </Label>
                                                    <MyDatePicker
                                                        value={personalInfo.licenseStartDate}
                                                        onChange={(date) =>
                                                            setPersonalInfo({
                                                                ...personalInfo,
                                                                licenseStartDate: date,
                                                            })
                                                        }
                                                        className={`w-full ${errors.license_start_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                                    />
                                                    {errors.license_start_date && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.license_start_date}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="licenseExpiryDate"
                                                        className="text-base text-slate-700 dark:text-slate-200"
                                                    >
                                                        تاريخ انتهاء الرخصة
                                                    </Label>
                                                    <MyDatePicker
                                                        value={personalInfo.licenseExpiryDate}
                                                        onChange={(date) =>
                                                            setPersonalInfo({
                                                                ...personalInfo,
                                                                licenseExpiryDate: date,
                                                            })
                                                        }
                                                        className={`w-full ${errors.license_expiry_date ? 'border-red-500 border-2 rounded-md' : ''}`}
                                                    />
                                                    {errors.license_expiry_date && (
                                                        <p className="text-sm text-red-500 mt-1">
                                                            {errors.license_expiry_date}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="md:col-span-4 w-full border-t border-slate-200 pt-6 md:border-r md:border-t-0 md:pr-8 md:pt-0 dark:border-slate-700">
                                                <div className="space-y-4">
                                                    <Label className="text-base font-semibold text-slate-700 dark:text-slate-200 block text-center mb-4">
                                                        صورة الرخصة
                                                    </Label>
                                                    <ImageInput
                                                        id="license-image"
                                                        isRectangular={true}
                                                        existingImage={personalInfo.licenseImage}
                                                        editable={true}
                                                        label="أضف صورة الرخصة"
                                                        onImageChange={(_file: File, base64: string) =>
                                                            setPersonalInfo({
                                                                ...personalInfo,
                                                                licenseImage: base64,
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-700">
                            <div className="flex flex-col gap-6">
                                {/* Tab Navigation */}
                                <div className="flex flex-row-reverse items-center justify-between gap-4">
                                    <Button
                                        onClick={() =>
                                            setActiveTab(
                                                activeTab === 'basic'
                                                    ? 'job'
                                                    : activeTab === 'job'
                                                        ? 'personal'
                                                        : 'personal',
                                            )
                                        }
                                        disabled={activeTab === 'personal'}
                                        variant="outline"
                                        className="h-11 flex-row-reverse gap-2 border-slate-300 text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        <span>التالي</span>
                                    </Button>
                                    <Button
                                        onClick={() =>
                                            setActiveTab(
                                                activeTab === 'job'
                                                    ? 'basic'
                                                    : activeTab === 'personal'
                                                        ? 'job'
                                                        : 'basic',
                                            )
                                        }
                                        disabled={activeTab === 'basic'}
                                        variant="outline"
                                        className="h-11 flex-row-reverse gap-2 border-slate-300 text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                                    >
                                        <span>السابق</span>
                                        <ArrowLeft className="h-4 w-4 rotate-180" />
                                    </Button>
                                </div>
                                {/* Action Buttons */}
                                <div className="flex flex-row-reverse gap-4">
                                    <Button
                                        onClick={handleSubmit}
                                        className="h-12 flex-row-reverse gap-2 bg-gradient-to-r from-green-600 to-green-500 px-8 font-semibold text-white shadow-lg shadow-green-500/30 transition-all duration-300 hover:from-green-700 hover:to-green-600 hover:shadow-green-600/40 dark:from-green-700 dark:to-green-600 dark:hover:from-green-800 dark:hover:to-green-700"
                                    >
                                        <Save className="h-5 w-5" />
                                        <span>حفظ البيانات</span>
                                    </Button>
                                    <Button
                                        onClick={handleNavigateBack}
                                        className="h-12 flex-row-reverse gap-2 bg-blue-600 px-8 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-blue-700 hover:shadow-xl dark:bg-blue-700 dark:hover:bg-blue-800"
                                    >
                                        <span>رجوع</span>
                                        <ArrowLeft className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
