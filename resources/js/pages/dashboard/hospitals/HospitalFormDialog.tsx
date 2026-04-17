import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AsyncSelect from 'react-select/async';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { toArabicNumerals } from '@/lib/utils';
import { AlertCircle, Building2, CalendarRange, Loader2, Pencil, Plus, User, Users, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';

interface DefaultDepartmentOption {
    id: number;
    name: string;
}

interface SubDepartmentOption {
    id: number;
    name: string;
}

interface HospitalRecord {
    id: number;
    personnel_id: number;
    department_id: number;
    sub_department_id?: number | null;
    personnel_name: string;
    rank: string;
    police_number: string | number;
    start_date: string;
    end_date?: string | null;
    diagnosis?: string | null;
}

interface PersonnelOption {
    value: number;
    label: string;
}

interface HospitalFormDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    defaultDepartment: DefaultDepartmentOption | null;
    subDepartments: SubDepartmentOption[];
    hospital: HospitalRecord | null;
}

const rtlAsyncSelectStyles = {
    control: (base: any) => ({
        ...base,
        minHeight: '48px',
        borderRadius: '12px',
        borderColor: '#cbd5e1',
        boxShadow: 'none',
        direction: 'rtl',
        textAlign: 'right',
        paddingInline: '6px',
    }),
    valueContainer: (base: any) => ({
        ...base,
        direction: 'rtl',
        justifyContent: 'flex-start',
        textAlign: 'right',
        paddingInline: '8px',
        gap: '4px',
    }),
    placeholder: (base: any) => ({
        ...base,
        insetInlineStart: 'auto',
        insetInlineEnd: '0',
        width: '100%',
        margin: 0,
        textAlign: 'right',
        color: '#94a3b8',
    }),
    singleValue: (base: any) => ({
        ...base,
        width: '100%',
        margin: 0,
        textAlign: 'right',
    }),
    multiValue: (base: any) => ({
        ...base,
        backgroundColor: '#eff6ff',
        borderRadius: '9999px',
        border: '1px solid #bfdbfe',
        direction: 'rtl',
    }),
    multiValueLabel: (base: any) => ({
        ...base,
        color: '#1d4ed8',
        fontWeight: 700,
        paddingInline: '10px',
    }),
    multiValueRemove: (base: any) => ({
        ...base,
        color: '#2563eb',
        borderRadius: '9999px 0 0 9999px',
        ':hover': {
            backgroundColor: '#2563eb',
            color: '#ffffff',
        },
    }),
    input: (base: any) => ({
        ...base,
        textAlign: 'right',
    }),
    indicatorsContainer: (base: any) => ({
        ...base,
        flexDirection: 'row-reverse',
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        paddingInline: '6px',
    }),
    clearIndicator: (base: any) => ({
        ...base,
        paddingInline: '6px',
    }),
    indicatorSeparator: () => ({
        display: 'none',
    }),
    menuPortal: (base: any) => ({
        ...base,
        zIndex: 99999,
        pointerEvents: 'auto',
    }),
    menu: (base: any) => ({
        ...base,
        zIndex: 99999,
        textAlign: 'right',
        direction: 'rtl',
        overflow: 'hidden',
        borderRadius: '12px',
    }),
    option: (base: any, state: any) => ({
        ...base,
        textAlign: 'right',
        direction: 'rtl',
        backgroundColor: state.isSelected ? '#2563eb' : state.isFocused ? '#eff6ff' : '#ffffff',
        color: state.isSelected ? '#ffffff' : '#0f172a',
        cursor: 'pointer',
    }),
};

export function HospitalFormDialog({
    open,
    onClose,
    onSuccess,
    defaultDepartment,
    subDepartments,
    hospital,
}: HospitalFormDialogProps) {
    const hasDefaultDepartment = Boolean(defaultDepartment?.id);
    const isEditing = Boolean(hospital);
    const [isLoading, setIsLoading] = useState(false);
    const [personnelInputValue, setPersonnelInputValue] = useState('');
    const [selectedPersonnel, setSelectedPersonnel] = useState<PersonnelOption | null>(null);
    const [selectedPersonnelList, setSelectedPersonnelList] = useState<PersonnelOption[]>([]);
    const [conflictMessages, setConflictMessages] = useState<string[]>([]);
    const [formData, setFormData] = useState({
        department_id: defaultDepartment ? String(defaultDepartment.id) : '',
        sub_department_id: '',
        personnel_id: '',
        personnel_ids: [] as number[],
        start_date: '',
        end_date: '',
        diagnosis: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        if (hospital) {
            const option = {
                value: hospital.personnel_id,
                label: `${hospital.rank} / ${hospital.personnel_name} (${toArabicNumerals(hospital.police_number)})`,
            };

            setFormData({
                department_id: defaultDepartment ? String(defaultDepartment.id) : String(hospital.department_id),
                sub_department_id: hospital.sub_department_id ? String(hospital.sub_department_id) : '',
                personnel_id: String(hospital.personnel_id),
                personnel_ids: [hospital.personnel_id],
                start_date: hospital.start_date || '',
                end_date: hospital.end_date || '',
                diagnosis: hospital.diagnosis || '',
            });
            setSelectedPersonnel(option);
            setSelectedPersonnelList([option]);
        } else {
            setFormData({
                department_id: defaultDepartment ? String(defaultDepartment.id) : '',
                sub_department_id: '',
                personnel_id: '',
                personnel_ids: [],
                start_date: '',
                end_date: '',
                diagnosis: '',
            });
            setSelectedPersonnel(null);
            setSelectedPersonnelList([]);
        }

        setConflictMessages([]);
        setPersonnelInputValue('');
    }, [open, hospital, defaultDepartment]);

    const subDepartmentOptions = useMemo<SelectOption[]>(() => {
        return subDepartments.map((subDepartment) => ({
            value: String(subDepartment.id),
            label: subDepartment.name,
        }));
    }, [subDepartments]);

    const selectedPersonnelCount = isEditing ? (selectedPersonnel ? 1 : 0) : selectedPersonnelList.length;

    const loadPersonnelOptions = async (inputValue: string) => {
        if (!formData.sub_department_id || inputValue.trim().length < 2) {
            return [];
        }

        try {
            const response = await axios.get(route('hospitals.personnel-search'), {
                params: {
                    sub_department_id: formData.sub_department_id,
                    q: inputValue,
                },
            });

            return response.data.map((person: any) => ({
                value: person.id,
                label: `${person.rank || 'بدون درجة'} / ${person.name} (${toArabicNumerals(person.police_number)})${person.sub_department ? ` - ${person.sub_department}` : ''}`,
            }));
        } catch (error) {
            return [];
        }
    };

    const handleSubDepartmentChange = (value: string) => {
        setFormData((prev) => ({
            ...prev,
            sub_department_id: value,
        }));
        setPersonnelInputValue('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setConflictMessages([]);

        if (!hasDefaultDepartment || !formData.department_id) {
            toast.error('لا توجد جهة رئيسية افتراضية محددة حالياً');
            return;
        }

        if (!formData.sub_department_id) {
            toast.error('يرجى اختيار الجهة الفرعية');
            return;
        }

        if (isEditing && !formData.personnel_id) {
            toast.error('يرجى اختيار الفرد');
            return;
        }

        if (!isEditing && formData.personnel_ids.length === 0) {
            toast.error('يرجى اختيار فرد واحد على الأقل');
            return;
        }

        if (!formData.start_date) {
            toast.error('يرجى تحديد تاريخ البداية');
            return;
        }

        setIsLoading(true);

        try {
            const basePayload = {
                department_id: Number(formData.department_id),
                sub_department_id: Number(formData.sub_department_id),
                start_date: formData.start_date,
                end_date: formData.end_date || null,
                diagnosis: formData.diagnosis || null,
            };

            const response = isEditing
                ? await axios.put(route('hospitals.update', hospital!.id), {
                    ...basePayload,
                    personnel_id: Number(formData.personnel_id),
                })
                : await axios.post(route('hospitals.store'), {
                    ...basePayload,
                    personnel_ids: formData.personnel_ids.map(Number),
                });

            toast.success(response.data.message);
            onSuccess();
            onClose();
        } catch (error: any) {
            const message = error.response?.data?.message || 'حدث خطأ أثناء حفظ السجل';
            const conflicts = Array.isArray(error.response?.data?.conflicts) ? error.response.data.conflicts : [];
            const validationErrors = error.response?.data?.errors;

            if (conflicts.length > 0) {
                setConflictMessages(conflicts);
                toast.error(message, { duration: 6000 });
            } else if (validationErrors) {
                const messages = Object.values(validationErrors)
                    .flat()
                    .filter(Boolean) as string[];
                setConflictMessages(messages);
                toast.error(messages[0] || message, { duration: 6000 });
            } else {
                toast.error(message);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
            <DialogContent
                onInteractOutside={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest('.react-select__menu') || target.closest('[id^="react-select"]')) {
                        e.preventDefault();
                    }
                }}
                className="max-w-2xl rounded-[2rem] border-none p-0 shadow-2xl [&>button]:left-5 [&>button]:right-auto [&>button]:top-5 [&>button]:z-20 [&>button]:rounded-full [&>button]:border [&>button]:border-white/20 [&>button]:bg-white/10 [&>button]:text-white [&>button]:opacity-100 hover:[&>button]:bg-white/20"
                dir="rtl"
            >
                <DialogHeader className="rounded-t-[2rem] bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-right text-white">
                    <DialogTitle className="flex w-full items-center justify-start gap-3 text-2xl font-bold">
                        {hospital ? 'تعديل سجل المستشفى' : 'تسجيل دخول مستشفى جديد'}
                        {hospital ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                    </DialogTitle>
                    <p className="mt-2 text-right text-sm leading-6 text-blue-100">
                        {defaultDepartment
                            ? `الجهة الرئيسية الحالية: ${defaultDepartment.name}`
                            : 'قم بتحديد جهة رئيسية افتراضية أولاً'}
                    </p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 rounded-b-[2rem] p-6 text-right dark:bg-slate-900 border-none">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2 md:col-span-2">
                            <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <Building2 className="h-4 w-4 text-blue-600" />
                                الجهة الرئيسية
                            </Label>
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right dark:border-slate-700 dark:bg-slate-800/60">
                                <div className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {defaultDepartment ? 'الجهة الافتراضية المستخدمة في التسجيل' : 'لا توجد جهة افتراضية'}
                                </div>
                                <div className="mt-1 text-lg font-bold leading-8 text-slate-800 dark:text-slate-100">
                                    {defaultDepartment?.name || 'غير محددة'}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <Building2 className="h-4 w-4 text-blue-600" />
                                الجهة الفرعية
                            </Label>
                            <ReactSelect
                                options={subDepartmentOptions}
                                value={formData.sub_department_id}
                                onChange={(value: string) => handleSubDepartmentChange(value || '')}
                                placeholder={
                                    !hasDefaultDepartment
                                        ? 'لا توجد جهة رئيسية افتراضية'
                                        : subDepartments.length > 0
                                            ? 'ابحث واختر الجهة الفرعية'
                                            : 'لا توجد جهات فرعية تابعة للجهة الافتراضية'
                                }
                                isDisabled={!hasDefaultDepartment || subDepartments.length === 0}
                                className="text-right"
                                menuPortalTarget={null}
                                menuPosition="absolute"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex flex-row-reverse items-center justify-between gap-2">
                                <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100">
                                    {isEditing ? <User className="h-4 w-4 text-blue-600" /> : <Users className="h-4 w-4 text-blue-600" />}
                                    {isEditing ? 'الفرد' : 'الأفراد'}
                                </Label>
                                {selectedPersonnelCount > 0 && (
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                        {toArabicNumerals(selectedPersonnelCount)} {isEditing ? 'فرد' : 'أفراد'}
                                    </span>
                                )}
                            </div>
                            <AsyncSelect
                                key={`personnel-search-${formData.sub_department_id}`}
                                cacheOptions
                                isClearable
                                isMulti={!isEditing}
                                closeMenuOnSelect={isEditing}
                                hideSelectedOptions={false}
                                controlShouldRenderValue={isEditing}
                                loadOptions={loadPersonnelOptions}
                                value={isEditing ? selectedPersonnel : selectedPersonnelList}
                                inputValue={personnelInputValue}
                                onInputChange={(value) => {
                                    setPersonnelInputValue(value);
                                    return value;
                                }}
                                onChange={(option: any) => {
                                    setConflictMessages([]);

                                    if (isEditing) {
                                        setSelectedPersonnel(option || null);
                                        setFormData((prev) => ({
                                            ...prev,
                                            personnel_id: option?.value ? String(option.value) : '',
                                            personnel_ids: option?.value ? [Number(option.value)] : [],
                                        }));
                                        return;
                                    }

                                    const selectedOptions = Array.isArray(option) ? option : [];
                                    setSelectedPersonnelList(selectedOptions);
                                    setFormData((prev) => ({
                                        ...prev,
                                        personnel_id: selectedOptions[0]?.value ? String(selectedOptions[0].value) : '',
                                        personnel_ids: selectedOptions.map((item: PersonnelOption) => Number(item.value)),
                                    }));
                                }}
                                isDisabled={!hasDefaultDepartment || !formData.sub_department_id}
                                placeholder={formData.sub_department_id ? (isEditing ? 'ابحث بالاسم أو رقم الشرطة...' : 'ابحث واختر أكثر من فرد...') : 'اختر الجهة الفرعية أولاً'}
                                noOptionsMessage={() => formData.sub_department_id ? 'لا توجد نتائج مطابقة' : 'اختر الجهة الفرعية أولاً'}
                                loadingMessage={() => 'جاري البحث...'}
                                menuPortalTarget={null}
                                menuPosition="absolute"
                                classNamePrefix="react-select"
                                isRtl={true}
                                formatOptionLabel={(option: any, { inputValue }: any) =>
                                    highlightOptionLabel(option.label, inputValue || '')
                                }
                                styles={rtlAsyncSelectStyles}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100 text-right">
                                <CalendarRange className="h-4 w-4 text-blue-600" />
                                من
                            </Label>
                            <MyDatePicker
                                value={formData.start_date}
                                onChange={(date) => setFormData((prev) => ({ ...prev, start_date: date }))}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100 text-right">
                                <CalendarRange className="h-4 w-4 text-blue-600" />
                                إلى
                            </Label>
                            <MyDatePicker
                                value={formData.end_date}
                                onChange={(date) => setFormData((prev) => ({ ...prev, end_date: date }))}
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label className="flex flex-row-reverse items-center justify-end gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <Stethoscope className="h-4 w-4 text-blue-600" />
                                التشخيص / الحالة
                            </Label>
                            <Input
                                value={formData.diagnosis}
                                onChange={(e) => setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))}
                                placeholder="اكتب التشخيص أو سبب دخول المستشفى..."
                                className="h-12 rounded-2xl border-slate-200 bg-white pr-4 text-right shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        {!isEditing && selectedPersonnelList.length > 0 && (
                            <div className="space-y-3 md:col-span-2">
                                <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50/50 p-4 shadow-inner dark:border-slate-700 dark:bg-slate-800/50">
                                    {selectedPersonnelList.map((option) => (
                                        <div
                                            key={option.value}
                                            className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 shadow-sm transition-all hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900"
                                        >
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{option.label}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const updated = selectedPersonnelList.filter((item) => item.value !== option.value);
                                                    setSelectedPersonnelList(updated);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        personnel_id: updated[0]?.value ? String(updated[0].value) : '',
                                                        personnel_ids: updated.map((item) => Number(item.value)),
                                                    }));
                                                }}
                                                className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition-all hover:bg-red-50 hover:text-red-500"
                                            >
                                                <Plus className="h-3.5 w-3.5 rotate-45" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {conflictMessages.length > 0 && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-right">
                            <div className="mb-2 flex flex-row-reverse items-center justify-end gap-2 font-bold text-red-700">
                                <AlertCircle className="h-4 w-4" />
                                ملاحظات النظام
                            </div>
                            <ul className="space-y-1 text-sm text-red-700 list-disc list-inside">
                                {conflictMessages.map((message, index) => (
                                    <li key={`${message}-${index}`}>{message}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <DialogFooter className="gap-3 sm:flex-row-reverse">
                        <Button
                            type="submit"
                            disabled={isLoading || !hasDefaultDepartment || subDepartments.length === 0}
                            className="h-12 flex-1 rounded-2xl bg-blue-600 hover:bg-blue-700"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    جاري الحفظ...
                                </span>
                            ) : hospital ? 'حفظ التعديلات' : 'تسجيل الدخول'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="h-12 rounded-2xl px-8"
                        >
                            إلغاء
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
