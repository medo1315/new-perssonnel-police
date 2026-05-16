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
    Briefcase,
    Download,
    CheckCircle2,
    Trash2,
    ArrowRight,
    AlertCircle
} from 'lucide-react';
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
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';
import CreatableSelect from 'react-select/creatable';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { COURSE_TYPE_NAMES } from '@/types/course-types';
import { usePermissions } from '@/hooks/usePermissions';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ViewMembersDialog } from './ViewMembersDialog';
import { ReminderSection } from '@/components/ReminderSection';
interface TeamsManagementProps {
    departmentId?: string | number | null;
    subDepartmentId?: string | number | null;
    rankId?: string | number | null;
    governorateId?: string | number | null;
}

export function TeamsManagement({ 
    departmentId, 
    subDepartmentId, 
    rankId, 
    governorateId 
}: TeamsManagementProps) {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState<any>(null);
    const [selectedPersonnelOptions, setSelectedPersonnelOptions] = useState<any[]>([]);
    const [courseTypes, setCourseTypes] = useState<any[]>([]);
    const [isAddCourseTypeOpen, setIsAddCourseTypeOpen] = useState(false);
    const [newCourseTypeName, setNewCourseTypeName] = useState('');
    const [isSavingCourseType, setIsSavingCourseType] = useState(false);
    const [teamTypeInputValue, setTeamTypeInputValue] = useState('');
    const [personnelInputValue, setPersonnelInputValue] = useState('');
    const [search, setSearch] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });

    const searchRef = useRef(search);

    // Sync refs with state
    useEffect(() => {
        searchRef.current = search;
    }, [search]);


    // Results Modal State
    const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    const [results, setResults] = useState<{ [key: number]: string }>({});
    const [isSavingResults, setIsSavingResults] = useState(false);

    // Delete Modal State
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [teamToDelete, setTeamToDelete] = useState<number | null>(null);

    // View Members State
    const [isViewMembersModalOpen, setIsViewMembersModalOpen] = useState(false);
    const [viewTeamContent, setViewTeamContent] = useState<any>(null);
    const [viewTeamMembers, setViewTeamMembers] = useState<any[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [conflictErrors, setConflictErrors] = useState<string[]>([]);


    useEffect(() => {
        const timer = setTimeout(() => {
            const api = tableRef.current?.getApi?.();
            if (api) {
                api.ajax.reload();
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleClearSearch = () => {
        setSearch('');
        const api = tableRef.current?.getApi?.();
        if (api) {
            api.search('').draw();
        }
        // Remove search param from URL
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.history.replaceState({}, '', url);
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
        enableReminder: false,
        remindAt: '',
        remindTime: '',
        frequency: 'once',
    });

    const [stats, setStats] = useState<any[]>([]);

    const courseTypeOptions = useMemo(() => courseTypes.map((type: any) => ({
        value: type.code || type.name,
        label: COURSE_TYPE_NAMES[type.code] || type.name
    })), [courseTypes]);

    useEffect(() => {
        fetchCourseTypes();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get(route('teams.statistics'));
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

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

    const handleCreateTeam = () => {
        setEditingTeam(null);
        reset();
        setConflictErrors([]);
        setSelectedPersonnelOptions([]);
        setIsModalOpen(true);
    };

    const handleEditTeam = async (team: any) => {
        setEditingTeam(team);
        const reminderData = team.reminder ? (() => {
            const dt = new Date(team.reminder.remind_at);
            if (!isNaN(dt.getTime())) {
                const y = dt.getFullYear();
                const m = String(dt.getMonth() + 1).padStart(2, '0');
                const d = String(dt.getDate()).padStart(2, '0');
                const h = String(dt.getHours()).padStart(2, '0');
                const min = String(dt.getMinutes()).padStart(2, '0');
                return {
                    remindAt: `${y}-${m}-${d}`,
                    remindTime: `${h}:${min}`
                };
            }
            return { remindAt: '', remindTime: '' };
        })() : { remindAt: '', remindTime: '' };

        setData({
            name: team.name,
            type: team.type || '',
            course_number: team.course_number || '',
            location: team.location || '',
            description: team.description || '',
            start_date: team.start_date ? team.start_date.split('T')[0] : '',
            end_date: team.end_date ? team.end_date.split('T')[0] : '',
            member_ids: [],
            enableReminder: !!team.reminder,
            remindAt: reminderData.remindAt,
            remindTime: reminderData.remindTime,
            frequency: team.reminder ? team.reminder.frequency : 'once',
        });
        setConflictErrors([]);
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
        setTeamToDelete(teamId);
        setIsDeleteDialogOpen(true);
    };

    const confirmDeleteTeam = () => {
        if (!teamToDelete) return;
        router.delete(route('teams.destroy', teamToDelete), {
            onSuccess: () => {
                tableRef.current?.getApi?.().ajax.reload();
                fetchStats();
                router.reload({ only: ['activePersonnelCount', 'activePersonnel'] });
                toast.success('تم حذف الفرقة بنجاح');
                setIsDeleteDialogOpen(false);
                setTeamToDelete(null);
            },
        });
    };

    const handleArchiveTeam = (teamId: number) => {
        router.post(route('teams.archive', teamId), {}, {
            onSuccess: () => {
                tableRef.current?.getApi?.().ajax.reload();
                fetchStats();
                router.reload({ only: ['activePersonnelCount', 'activePersonnel'] });
                toast.success('تم نقل الفرقة للأرشيف');
            },
        });
    };

    const handleManageResults = async (team: any) => {
        setSelectedTeam(team);
        try {
            const response = await fetch(route('teams.members', team.id), {
                credentials: 'include'
            });
            const members = await response.json();
            setTeamMembers(members);
            const initialResults: { [key: number]: string } = {};
            members.forEach((m: any) => {
                initialResults[m.id] = m.result || '';
            });
            setResults(initialResults);
            setIsResultsModalOpen(true);
        } catch (error) {
            toast.error('حدث خطأ أثناء تحميل بيانات الأفراد');
        }
    };

    const handleSaveResults = () => {
        if (!selectedTeam) return;
        setIsSavingResults(true);
        router.post(route('teams.save-results', selectedTeam.id), {
            results: results
        }, {
            onSuccess: () => {
                setIsSavingResults(false);
                setIsResultsModalOpen(false);
                tableRef.current?.getApi?.().ajax.reload();
                fetchStats();
                router.reload({ only: ['activePersonnelCount', 'activePersonnel'] });
                toast.success('تم حفظ النتائج بنجاح');
            },
            onError: () => {
                setIsSavingResults(false);
                toast.error('حدث خطأ أثناء حفظ النتائج');
            }
        });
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setConflictErrors([]);
        try {
            if (editingTeam) {
                // Use POST with _method: 'PUT' for better Laravel compatibility and ensure ID is passed
                await axios.post(route('teams.update', editingTeam.id), {
                    ...data,
                    _method: 'PUT'
                });
                tableRef.current?.getApi?.().ajax.reload();
                fetchStats();
                router.reload({ only: ['activePersonnelCount', 'activePersonnel'] });
                setSelectedPersonnelOptions([]);
                setConflictErrors([]);
                setIsModalOpen(false);
                toast.success('تم تحديث الفرقة بنجاح');
            } else {
                await axios.post(route('teams.store'), data);
                tableRef.current?.getApi?.().ajax.reload();
                fetchStats();
                router.reload({ only: ['activePersonnelCount', 'activePersonnel'] });
                setSelectedPersonnelOptions([]);
                setConflictErrors([]);
                setIsModalOpen(false);
                toast.success('تم إنشاء الفرقة بنجاح');
                reset();
            }
        } catch (error: any) {
            if (error.response?.status === 422) {
                const { message, conflicting, errors: validationErrors } = error.response.data;
                if (conflicting && conflicting.length > 0) {
                    setConflictErrors(conflicting);
                    // Use standard toast for the main message
                    toast.error(message, { duration: 6000 });
                } else if (validationErrors) {
                    const allErrors: string[] = [];
                    Object.values(validationErrors).forEach((msgs: any) => {
                        const msg = Array.isArray(msgs) ? msgs[0] : msgs;
                        allErrors.push(msg);
                    });
                    setConflictErrors(allErrors);
                } else if (message) {
                    setConflictErrors([message]);
                }
            } else {
                toast.error('حدث خطأ أثناء الحفظ');
            }
        } finally {
            setIsSubmitting(false);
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
                                <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 text-right">الفرق النشطة</CardTitle>
                                <CardDescription className="text-right">الفرق وفرز الأعضاء</CardDescription>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {can('add-teams') && (
                                <Button
                                    onClick={handleCreateTeam}
                                    className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-2xl px-6 h-12 gap-2 shadow-lg shadow-blue-500/30 active:scale-95 transition-all text-base"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>إضافة فرقة جديدة</span>
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                onClick={() => window.history.back()}
                                className="h-12 rounded-2xl border-slate-200 dark:border-slate-700 px-6 gap-2"
                            >
                                <ArrowRight className="w-5 h-5" />
                                <span>رجوع</span>
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="flex-1 relative">
                            <Input
                                type="text"
                                placeholder="ابحث باسم الفرقة..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-12 text-right pr-4 pl-12"
                            />
                            {search && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleClearSearch}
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
                                d.status = 'active';
                                d.custom_search = searchRef.current;
                                if (departmentId) d.department_id = departmentId;
                                if (subDepartmentId) d.sub_department_id = subDepartmentId;
                                if (rankId) d.rank_id = rankId;
                                if (governorateId) d.governorate_id = governorateId;
                                // Pass highlight_person_id from URL if present
                                const urlParams = new URLSearchParams(window.location.search);
                                const highlightPersonId = urlParams.get('highlight_person_id');
                                if (highlightPersonId) d.highlight_person_id = highlightPersonId;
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
                                    // Auto-scroll to highlighted row
                                    setTimeout(() => {
                                        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    }, 600);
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
                                data: 'type',
                                className: 'font-bold text-blue-700 dark:text-blue-400 min-w-[200px] text-right',
                                render: (data: any) => {
                                    const label = COURSE_TYPE_NAMES[data] || data;
                                    return `<span class="cursor-pointer hover:text-blue-900 transition-colors">${label}</span>`;
                                }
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
                                render: (data: any) => formatDateArabic(data)
                            },
                            {
                                title: 'تاريخ الانتهاء',
                                data: 'end_date',
                                className: 'text-center font-bold text-slate-700 dark:text-slate-200 min-w-[120px]',
                                render: (data: any) => formatDateArabic(data)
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
                                render: (id: any) => {
                                    return `
                                        <div class="flex items-center justify-center gap-2">
                                            <button class="manage-results-btn p-2 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white border border-orange-200 transition-all shadow-sm" title="رصد النتائج">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            </button>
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
                            document.querySelectorAll('.manage-results-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleManageResults(row);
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
                <DialogContent className="max-w-3xl rounded-3xl overflow-hidden border-none shadow-2xl p-0 flex flex-col max-h-[90vh]">
                    <div className="bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-white text-right">
                        <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                            {editingTeam ? 'تعديل الفرقة' : 'إضافة فرقة جديدة'}
                            <Users className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-blue-100 mt-1">
                            أدخل بيانات الفرقة وقم بإدارة الأفراد المنضمين إليها
                        </DialogDescription>
                    </div>

                    <ScrollArea className="flex-1 overflow-y-auto">
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <Label htmlFor="type" className="text-right block font-bold">اسم الفرقة</Label>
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
                                    <CreatableSelect
                                        id="type"
                                        isClearable
                                        options={courseTypeOptions}
                                        value={courseTypeOptions.find((option: any) => option.value === data.type) || (data.type ? { value: data.type, label: COURSE_TYPE_NAMES[data.type] || data.type } : null)}
                                        inputValue={teamTypeInputValue}
                                        onInputChange={(val) => setTeamTypeInputValue(val)}
                                        onChange={(option: any) => {
                                            const val = option ? option.value : '';
                                            const label = option ? option.label : '';
                                            setData(prev => ({ ...prev, type: val, name: prev.name || label }));
                                        }}
                                        formatOptionLabel={(option: any, { inputValue }: any) =>
                                            highlightOptionLabel(option.label, inputValue || '')
                                        }
                                        onCreateOption={async (inputValue: string) => {
                                            setIsSavingCourseType(true);
                                            try {
                                                const response = await axios.post(route('course-types.store'), { name: inputValue });
                                                const newType = response.data;
                                                toast.success('تم إضافة نوع الفرقة بنجاح');
                                                await fetchCourseTypes();
                                                setData(prev => ({
                                                    ...prev,
                                                    type: newType.code || newType.name,
                                                    name: prev.name || newType.name
                                                }));
                                            } catch (error: any) {
                                                toast.error(error.response?.data?.message || 'حدث خطأ في الاتصال');
                                            } finally {
                                                setIsSavingCourseType(false);
                                            }
                                        }}
                                        placeholder="اختر أو ابحث عن نوع الفرقة..."
                                        noOptionsMessage={() => "لم يتم العثور على نتائج، اضغط Enter للإضافة"}
                                        formatCreateLabel={(inputValue) => `إضافة نوع جديد: "${inputValue}"`}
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
                                    />
                                    {errors.type && <p className="text-red-500 text-xs text-right mt-1">{errors.type}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-4">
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
                                    inputValue={personnelInputValue}
                                    onInputChange={(val) => setPersonnelInputValue(val)}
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
                                    <div className="space-y-3 mt-4">
                                        <div className="flex items-center justify-between">
                                            <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100">
                                                {toArabicNumerals(selectedPersonnelOptions.length)} فرد مختار
                                            </Badge>
                                            <Label className="text-right block text-sm font-bold text-slate-700">الأفراد المختارين</Label>
                                        </div>
                                        <div className="flex flex-wrap gap-2 max-h-[180px] overflow-y-auto p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner">
                                            {selectedPersonnelOptions.map((option: any) => (
                                                <div key={option.value} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-300 hover:shadow-md transition-all group">
                                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{option.label}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updated = selectedPersonnelOptions.filter((o: any) => o.value !== option.value);
                                                            setSelectedPersonnelOptions(updated);
                                                            setData('member_ids', updated.map((o: any) => o.value));
                                                        }}
                                                        className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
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

                            <div className="border-t pt-6">
                                <ReminderSection
                                    enableReminder={data.enableReminder}
                                    onEnableChange={(val) => setData('enableReminder', val)}
                                    remindAt={data.remindAt}
                                    onDateChange={(val) => setData('remindAt', val)}
                                    remindTime={data.remindTime}
                                    onTimeChange={(val) => setData('remindTime', val)}
                                    frequency={data.frequency}
                                    onFrequencyChange={(val) => setData('frequency', val)}
                                />
                            </div>

                            {conflictErrors.length > 0 && (
                                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 animate-in fade-in slide-in-from-top-2 text-right">
                                    <div className="flex items-center justify-end gap-2 text-red-600 font-bold mb-2">
                                        <span>تنبيـه بوجود تعارض في الأفراد:</span>
                                        <AlertCircle className="w-4 h-4" />
                                    </div>
                                    <ul className="space-y-1 pl-6 list-disc list-inside text-red-700 text-sm">
                                        {conflictErrors.map((err, i) => (
                                            <li key={i}>{err}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <DialogFooter className="flex-row-reverse gap-3">
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 h-12 rounded-2xl shadow-lg shadow-blue-500/20"
                                >
                                    {isSubmitting ? (
                                        <div className="flex items-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            جاري الحفظ...
                                        </div>
                                    ) : (
                                        editingTeam ? 'حفظ التعديلات' : 'إضافة الفرقة'
                                    )}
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
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            {/* مودال رصد النتائج */}
            <Dialog open={isResultsModalOpen} onOpenChange={setIsResultsModalOpen}>
                <DialogContent className="max-w-4xl rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-orange-600 to-orange-700 p-6 text-white text-right">
                        <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                            رصد نتائج الفرقة: {COURSE_TYPE_NAMES[selectedTeam?.type] || selectedTeam?.name}
                            <CheckCircle2 className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-orange-100 mt-1">
                            قم بإدخال نتائج الأفراد المنضمين لهذه الفرقة. سيتم تحديث الدفاتر تلقائياً عند الحفظ.
                        </DialogDescription>
                    </div>

                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {teamMembers.map((member) => (
                                <div key={member.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="text-right">
                                            <div className="font-bold text-slate-800 dark:text-slate-100">{member.rank?.title || ''} / {member.name}</div>
                                            <div className="text-xs text-slate-500">{toArabicNumerals(member.police_number)}</div>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs text-slate-500 block text-right">النتيجة</Label>
                                        <Input
                                            value={results[member.id] || ''}
                                            onChange={(e) => setResults({ ...results, [member.id]: e.target.value })}
                                            placeholder="أدخل النتيجة (مثال: اجتاز / لم يجتز / 85%)"
                                            className="text-right h-10 rounded-xl"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        {teamMembers.length === 0 && (
                            <div className="text-center py-10 text-slate-400">لا يوجد أفراد مسجلين في هذه الفرقة</div>
                        )}
                    </div>

                    <DialogFooter className="p-6 bg-slate-50 dark:bg-slate-900 flex-row-reverse gap-3">
                        <Button
                            onClick={handleSaveResults}
                            disabled={isSavingResults}
                            className="flex-1 bg-orange-600 hover:bg-orange-700 h-12 rounded-2xl shadow-lg shadow-orange-500/20"
                        >
                            {isSavingResults ? 'جاري الحفظ...' : 'حفظ النتائج وتحديث الدفاتر'}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setIsResultsModalOpen(false)}
                            className="px-8 h-12 rounded-2xl border-slate-200"
                        >
                            إلغاء
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-2xl border-0 shadow-xl p-6">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            تأكيد الحذف
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-500 dark:text-slate-400 mt-2">
                            هل أنت متأكد من حذف هذه الفرقة؟ لا يمكن التراجع عن هذا الإجراء وسيتم حذف جميع البيانات المتعلقة بها.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-6 flex flex-row-reverse gap-3">
                        <AlertDialogAction
                            onClick={confirmDeleteTeam}
                            className="bg-red-500 hover:bg-red-600 text-white font-semibold h-11 px-6 rounded-xl transition-colors"
                        >
                            نعم، أحذف
                        </AlertDialogAction>
                        <AlertDialogCancel
                            onClick={() => {
                                setIsDeleteDialogOpen(false);
                                setTeamToDelete(null);
                            }}
                            className="h-11 px-6 rounded-xl border-slate-200 hover:bg-slate-50 transition-colors"
                        >
                            إلغاء
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
