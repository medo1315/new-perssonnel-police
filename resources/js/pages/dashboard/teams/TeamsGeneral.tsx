import { useRef, useState, useEffect, useMemo } from 'react';
import { useForm, router } from '@inertiajs/react';
import axios from 'axios';
import { CustomDataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    Users,
    Plus,
    X,
} from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { route } from 'ziggy-js';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { COURSE_TYPE_NAMES } from '@/types/course-types';
import { usePermissions } from '@/hooks/usePermissions';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { ViewMembersDialog } from './ViewMembersDialog';

export function TeamsGeneral() {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState<any>(null);
    const [selectedPersonnelOptions, setSelectedPersonnelOptions] = useState<any[]>([]);
    const [courseTypes, setCourseTypes] = useState<any[]>([]);
    const [isAddCourseTypeOpen, setIsAddCourseTypeOpen] = useState(false);
    const [newCourseTypeName, setNewCourseTypeName] = useState('');
    const [isSavingCourseType, setIsSavingCourseType] = useState(false);
    const [search, setSearch] = useState('');

    // View Members State
    const [isViewMembersModalOpen, setIsViewMembersModalOpen] = useState(false);
    const [viewTeamContent, setViewTeamContent] = useState<any>(null);
    const [viewTeamMembers, setViewTeamMembers] = useState<any[]>([]);

    const courseTypeOptions = useMemo(() => courseTypes.map((type: any) => ({
        value: type.code || type.name,
        label: COURSE_TYPE_NAMES[type.code] || type.name
    })), [courseTypes]);

    useEffect(() => {
        fetchCourseTypes();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            const api = tableRef.current?.getApi?.();
            if (api) {
                api.ajax.reload();
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const fetchCourseTypes = async () => {
        try {
            const response = await axios.get(route('course-types.index'));
            setCourseTypes(response.data);
        } catch (error) {
            console.error('Error fetching course types:', error);
        }
    };

    const handleAddCourseType = async () => {
        if (!newCourseTypeName.trim()) return;
        setIsSavingCourseType(true);
        try {
            await axios.post(route('course-types.store'), { name: newCourseTypeName });
            toast.success('تم إضافة نوع الفرقة بنجاح');
            setNewCourseTypeName('');
            setIsAddCourseTypeOpen(false);
            await fetchCourseTypes();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'حدث خطأ أثناء الإضافة');
        } finally {
            setIsSavingCourseType(false);
        }
    };

    const { data, setData, post, put, processing, reset, errors } = useForm({
        name: '',
        type: '',
        course_number: '',
        location: '',
        description: '',
        start_date: '',
        end_date: '',
        member_ids: [] as number[],
    });

    const handleCreateTeam = () => {
        setEditingTeam(null);
        reset();
        setSelectedPersonnelOptions([]);
        setIsModalOpen(true);
    };

    const handleEditTeam = async (team: any) => {
        setEditingTeam(team);
        setData({
            name: team.name,
            type: team.type || '',
            course_number: team.course_number || '',
            location: team.location || '',
            description: team.description || '',
            start_date: team.start_date ? team.start_date.split('T')[0] : '',
            end_date: team.end_date ? team.end_date.split('T')[0] : '',
            member_ids: [],
        });
        setIsModalOpen(true);

        try {
            const response = await fetch(route('teams.members', team.id), {
                credentials: 'include'
            });
            const members = await response.json();
            const options = members.map((p: any) => ({
                value: p.id,
                label: `${p.rank?.title || ''} / ${p.name} (${toArabicNumerals(p.police_number)})`,
                ...p
            }));
            setSelectedPersonnelOptions(options);
            setData((prev: any) => ({ ...prev, member_ids: options.map((o: any) => o.value) }));
        } catch (error) {
            console.error('Error loading members:', error);
        }
    };

    const handleDeleteTeam = (teamId: number) => {
        if (confirm('هل أنت متأكد من حذف هذه الفرقة؟')) {
            router.delete(route('teams.destroy', teamId), {
                onSuccess: () => {
                    tableRef.current?.getApi?.().ajax.reload();
                    toast.success('تم حذف الفرقة بنجاح');
                },
            });
        }
    };

    const loadPersonnelOptions = async (inputValue: string) => {
        if (!inputValue || inputValue.length < 2) return [];
        try {
            const response = await fetch(`${route('teams.personnel-search')}?q=${encodeURIComponent(inputValue)}`, {
                credentials: 'include'
            });
            const searchData = await response.json();
            return searchData.map((p: any) => ({
                value: p.id,
                label: `${p.rank} / ${p.name} (${toArabicNumerals(p.police_number)})`,
                ...p
            }));
        } catch (error) {
            return [];
        }
    };

    const handleViewMembers = async (rowData: any) => {
        setViewTeamContent(rowData);
        setViewTeamMembers([]);
        setIsViewMembersModalOpen(true);
        try {
            const response = await fetch(route('teams.members', rowData.id), {
                credentials: 'include'
            });
            const members = await response.json();
            setViewTeamMembers(members);
        } catch (error) {
            toast.error('حدث خطأ أثناء تحميل الأفراد');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingTeam) {
            put(route('teams.update', editingTeam.id), {
                onSuccess: () => {
                    tableRef.current?.getApi?.().ajax.reload();
                    setIsModalOpen(false);
                    toast.success('تم تحديث الفرقة بنجاح');
                },
            });
        } else {
            post(route('teams.store'), {
                onSuccess: () => {
                    tableRef.current?.getApi?.().ajax.reload();
                    setIsModalOpen(false);
                    toast.success('تم إنشاء الفرقة بنجاح');
                    reset();
                },
            });
        }
    };

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-3xl group">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-6 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-blue-600 dark:text-blue-400 font-bold text-xl">
                                <Users />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 text-right">كافة الفرق</CardTitle>
                                <CardDescription className="text-right">عرض جميع الفرق (النشطة والمكتملة والأرشيف)</CardDescription>
                            </div>
                        </div>
                        {can('add-teams') && (
                            <Button
                                onClick={handleCreateTeam}
                                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-2xl px-6 h-12 gap-2 shadow-lg shadow-blue-500/30 active:scale-95 transition-all text-base"
                            >
                                <Plus className="w-5 h-5" />
                                <span>إضافة فرقة جديدة</span>
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="flex-1 relative">
                            <Input
                                type="text"
                                placeholder="ابحث باسم الفرقة أو اسم الفرد..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-12 text-right pr-4 pl-12"
                            />
                            {search && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSearch('')}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 h-8 px-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                >
                                    <X className="w-4 h-4 ml-1" />
                                    إلغاء الفلتر
                                </Button>
                            )}
                        </div>
                    </div>
                    <CustomDataTable
                        ref={tableRef}
                        ajax={{
                            url: route('teams.data'),
                            data: (d: any) => {
                                d.status = 'all';
                                d.custom_search = search;
                                return d;
                            }
                        }}
                        options={{
                            layout: {
                                topStart: 'buttons',
                            },
                            buttons: ['pdf', 'print'],
                            searching: true,
                            ordering: true,
                            pageLength: 25,
                            createdRow: (row: any, data: any) => {
                                if (data.matched_person_name) {
                                    row.style.backgroundColor = '#fef9c3';
                                    row.style.borderRight = '4px solid #eab308';
                                } else {
                                    row.style.backgroundColor = '';
                                    row.style.borderRight = '';
                                }
                            }
                        } as any}
                        columns={[
                            {
                                title: 'م',
                                data: 'DT_RowIndex',
                                className: 'text-center w-12 font-bold',
                                orderable: false,
                                searchable: false,
                                render: (data: any) => toArabicNumerals(data)
                            },
                            {
                                data: 'matched_person_name',
                                visible: false,
                                searchable: false,
                                orderable: false
                            },
                            {
                                title: 'اسم الفرقة',
                                data: 'name',
                                className: 'font-bold text-blue-700 dark:text-blue-400 min-w-[200px] text-center',
                                render: (data: any, type: any, row: any) => {
                                    let statusBadge = '';
                                    if (row.status === 'completed') statusBadge = '<span class="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs mr-2">مكتملة</span>';
                                    else if (row.status === 'archived') statusBadge = '<span class="px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs mr-2">أرشيف</span>';
                                    else statusBadge = '<span class="px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs mr-2">نشطة</span>';

                                    const label = COURSE_TYPE_NAMES[row.type] || data;
                                    return `<div class="flex items-center justify-between"><span class="cursor-pointer hover:text-blue-900 transition-colors">${label}</span>${statusBadge}</div>`;
                                }
                            },
                            {
                                title: 'النوع',
                                data: 'type',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[120px]',
                                render: (data: any) => COURSE_TYPE_NAMES[data] || data || '-'
                            },
                            {
                                title: 'رقم الدورة',
                                data: 'course_number',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[100px]',
                                render: (data: any) => data ? toArabicNumerals(data) : '-'
                            },
                            {
                                title: 'المكان',
                                data: 'location',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[150px]',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'تاريخ البداية',
                                data: 'start_date',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[120px]',
                                render: (data: any) => data ? toArabicNumerals(data.split('T')[0]) : '-'
                            },
                            {
                                title: 'تاريخ الانتهاء',
                                data: 'end_date',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[120px]',
                                render: (data: any) => data ? toArabicNumerals(data.split('T')[0]) : '-'
                            },
                            {
                                title: 'الأفراد',
                                data: 'personnel_count',
                                className: 'text-center',
                                searchable: false,
                                orderable: false,
                                render: (data: any, type: any, row: any) => {
                                    const matchBg = row.matched_person_name ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-500 border-yellow-300' : 'bg-green-50 text-green-600 hover:bg-green-600 border-green-200';
                                    const matchIcon = row.matched_person_name
                                        ? `<svg class="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`
                                        : `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>`;

                                    return `
                                    <div class="flex flex-col items-center gap-1">
                                        <button class="view-members-quick-btn p-2 rounded-xl ${matchBg} hover:text-white border transition-all shadow-sm group/eye" title="${row.matched_person_name ? 'الفرد متواجد في هذه الفرقة' : 'عرض الأعضاء'}">
                                            <div class="flex items-center gap-2">
                                                ${matchIcon}
                                                <span class="font-bold text-sm">${toArabicNumerals(data)}</span>
                                            </div>
                                        </button>
                                        ${row.matched_person_name ? `<div class="text-[9px] text-yellow-700 font-bold bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-200 animate-pulse whitespace-nowrap">${row.matched_person_name}</div>` : ''}
                                    </div>
                                    `;
                                }
                            },
                            ...(can('edit-teams') || can('delete-teams') ? [{
                                title: 'الإجراءات',
                                data: 'id',
                                className: 'text-center min-w-[180px]',
                                orderable: false,
                                render: (id: any, type: any, row: any) => {
                                    if (row.status !== 'active' && !can('view-teams')) return ''; // Hide actions for non-active if needed, but keeping simple
                                    return `
                                        <div class="flex items-center justify-center gap-2">
                                            ${can('edit-teams') ? `
                                            <button class="edit-team-btn p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-200 transition-all shadow-sm" title="تعديل">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </button>` : ''}
                                            ${can('delete-teams') ? `
                                            <button class="delete-team-btn p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 transition-all shadow-sm" title="حذف">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>` : ''}
                                        </div>
                                    `;
                                }
                            }] : [])
                        ]}
                        onDraw={() => {
                            document.querySelectorAll('.edit-team-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleEditTeam(row);
                                };
                            });

                            document.querySelectorAll('.delete-team-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleDeleteTeam(row.id);
                                };
                            });
                            document.querySelectorAll('.view-members-quick-btn').forEach((btn: any) => {
                                btn.onclick = (e: any) => {
                                    e.preventDefault();
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleViewMembers(row);
                                };
                            });
                        }}
                    />
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-2xl rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-white text-right">
                        <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                            {editingTeam ? 'تعديل الفرقة' : 'إضافة فرقة جديدة'}
                            <Users className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-blue-100 mt-1">
                            أدخل بيانات الفرقة وقم بإدارة الأفراد المنضمين إليها
                        </DialogDescription>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-center block font-bold">اسم الفرقة</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="h-12 rounded-xl text-center"
                                    placeholder="مثال: التدريب الصيفي"
                                />
                                {errors.name && <p className="text-red-500 text-xs text-right mt-1">{errors.name}</p>}
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Label htmlFor="type" className="text-right block font-bold">نوع الفرقة</Label>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setIsAddCourseTypeOpen(true)}
                                        className="text-blue-600 hover:text-blue-700 h-6 p-0 flex items-center gap-1"
                                    >
                                        <Plus className="w-3 h-3" />
                                        <span className="text-[10px]">إضافة نوع جديد</span>
                                    </Button>
                                </div>
                                <Select
                                    id="type"
                                    options={courseTypeOptions}
                                    value={courseTypeOptions.find((option: any) => option.value === data.type) || (data.type ? { value: data.type, label: COURSE_TYPE_NAMES[data.type] || data.type } : null)}
                                    onChange={(option: any) => setData('type', option ? option.value : '')}
                                    placeholder="اختر أو ابحث عن نوع الفرقة..."
                                    noOptionsMessage={() => "لم يتم العثور على نتائج"}
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                    isRtl={true}
                                    styles={{
                                        control: (base) => ({
                                            ...base,
                                            minHeight: '48px',
                                            borderRadius: '12px',
                                            border: '1px solid #e2e8f0',
                                            '&:hover': { border: '1px solid #3b82f6' },
                                            boxShadow: 'none',
                                            textAlign: 'right'
                                        }),
                                        menu: (base) => ({
                                            ...base,
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            zIndex: 50
                                        }),
                                        option: (base, state) => ({
                                            ...base,
                                            textAlign: 'right',
                                            backgroundColor: state.isFocused ? '#f1f5f9' : 'transparent',
                                            color: '#1e293b',
                                            '&:active': { backgroundColor: '#e2e8f0' }
                                        })
                                    }}
                                    formatOptionLabel={(option: any, { inputValue }: any) =>
                                        highlightOptionLabel(option.label, inputValue || '')
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="course_number" className="text-right block font-bold">رقم الدورة</Label>
                                <Input
                                    id="course_number"
                                    value={data.course_number}
                                    onChange={(e) => setData('course_number', e.target.value)}
                                    className="h-12 rounded-xl text-right"
                                    placeholder="مثال: الفرقة 45 / الدورة 3"
                                />
                                {errors.course_number && <p className="text-red-500 text-xs text-right mt-1">{errors.course_number}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location" className="text-right block font-bold">مكان الانعقاد</Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    className="h-12 rounded-xl text-right"
                                    placeholder="مثال: قاعة الاجتماعات"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 text-right">
                                <Label htmlFor="start_date" className="block font-bold">تاريخ البداية</Label>
                                <MyDatePicker
                                    value={data.start_date}
                                    onChange={(date) => setData('start_date', date)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 text-right flex-1">
                                <Label htmlFor="end_date" className="block font-bold">تاريخ الانتهاء</Label>
                                <MyDatePicker
                                    value={data.end_date}
                                    onChange={(date) => setData('end_date', date)}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label className="text-right block font-bold">إضافة أفراد للفرقة</Label>
                            <AsyncSelect
                                isMulti
                                cacheOptions
                                loadOptions={loadPersonnelOptions}
                                value={selectedPersonnelOptions}
                                onChange={(options: any) => {
                                    const updated = options || [];
                                    setSelectedPersonnelOptions(updated);
                                    setData('member_ids', updated.map((o: any) => o.value));
                                }}
                                formatOptionLabel={(option: any, { inputValue }: any) =>
                                    highlightOptionLabel(option.label, inputValue || '')
                                }
                                placeholder="ابحث بالاسم أو رقم الشرطة لإضافة أفراد..."
                                noOptionsMessage={() => "لم يتم العثور على أفراد"}
                                loadingMessage={() => "جاري البحث..."}
                                className="react-select-container"
                                classNamePrefix="react-select"
                                isRtl={true}
                                styles={{
                                    control: (base) => ({
                                        ...base,
                                        minHeight: '48px',
                                        borderRadius: '12px',
                                        border: '1px solid #e2e8f0',
                                        '&:hover': { border: '1px solid #3b82f6' },
                                        boxShadow: 'none'
                                    })
                                }}
                            />

                            {selectedPersonnelOptions.length > 0 && (
                                <div className="space-y-2 mt-4">
                                    <Label className="text-right block text-xs text-slate-500">الأفراد الحاليين (${selectedPersonnelOptions.length} فرد)</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        {selectedPersonnelOptions.map((option: any) => (
                                            <div key={option.value} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm group">
                                                <div className="flex flex-col text-right">
                                                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{option.label}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const updated = selectedPersonnelOptions.filter((o: any) => o.value !== option.value);
                                                        setSelectedPersonnelOptions(updated);
                                                        setData('member_ids', updated.map((o: any) => o.value));
                                                    }}
                                                    className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-right block font-bold">ملاحظات إضافية</Label>
                            <Textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="min-h-[80px] rounded-xl text-right resize-none"
                                placeholder="اكتب أي ملاحظات هنا..."
                            />
                        </div>

                        <DialogFooter className="flex-row-reverse gap-3">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 h-12 rounded-2xl shadow-lg shadow-blue-500/20"
                            >
                                {editingTeam ? 'حفظ التعديلات' : 'إضافة الفرقة'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsModalOpen(false)}
                                className="px-8 h-12 rounded-2xl border-slate-200"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* مودال إضافة نوع فرقة جديد */}
            <Dialog open={isAddCourseTypeOpen} onOpenChange={setIsAddCourseTypeOpen}>
                <DialogContent className="max-w-md rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-white text-right">
                        <DialogTitle className="text-xl font-bold flex items-center justify-end gap-3">
                            إضافة نوع فرقة جديد
                            <Plus className="w-5 h-5" />
                        </DialogTitle>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-course-type" className="text-right block font-bold">اسم النوع</Label>
                            <Input
                                id="new-course-type"
                                value={newCourseTypeName}
                                onChange={(e) => setNewCourseTypeName(e.target.value)}
                                className="h-12 rounded-xl text-right"
                                placeholder="مثال: دورة أمن وحراسة متقدمة"
                            />
                        </div>

                        <DialogFooter className="flex-row-reverse gap-3 pt-4">
                            <Button
                                onClick={handleAddCourseType}
                                disabled={isSavingCourseType || !newCourseTypeName.trim()}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 h-12 rounded-2xl"
                            >
                                {isSavingCourseType ? 'جاري الحفظ...' : 'حفظ النوع'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddCourseTypeOpen(false)}
                                className="px-8 h-12 rounded-2xl border-slate-200"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <ViewMembersDialog
                isOpen={isViewMembersModalOpen}
                onClose={() => setIsViewMembersModalOpen(false)}
                team={viewTeamContent}
                members={viewTeamMembers}
            />
        </div>
    );
}
