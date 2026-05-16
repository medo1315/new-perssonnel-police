import { useRef, useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Archive, RotateCcw, Trash2, Download, Edit2, X } from 'lucide-react';
import { toArabicNumerals, formatDateArabic } from '@/lib/utils';
import { route } from 'ziggy-js';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { usePermissions } from '@/hooks/usePermissions';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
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
import { ViewMembersDialog } from './ViewMembersDialog';

export function TeamsArchive() {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [newEndDate, setNewEndDate] = useState('');

    // Result Edit State
    const [isEditResultModalOpen, setIsEditResultModalOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [editResultTeamId, setEditResultTeamId] = useState<number | null>(null);
    const [newResultValue, setNewResultValue] = useState('');
    const [isSavingResult, setIsSavingResult] = useState(false);

    // Permanent Delete State
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [teamToDeleteId, setTeamToDeleteId] = useState<number | null>(null);

    // View Members State
    const [isViewMembersModalOpen, setIsViewMembersModalOpen] = useState(false);
    const [viewTeamContent, setViewTeamContent] = useState<any>(null);
    const [viewTeamMembers, setViewTeamMembers] = useState<any[]>([]);

    const handleRestoreClick = (team: any) => {
        setSelectedTeam(team);
        setNewEndDate(team.end_date ? team.end_date.split('T')[0] : '');
        setIsRestoreModalOpen(true);
    };

    const handleRestoreSubmit = () => {
        if (!selectedTeam) return;

        router.post(route('teams.restore', selectedTeam.id), {
            end_date: newEndDate
        }, {
            onSuccess: () => {
                setIsRestoreModalOpen(false);
                tableRef.current?.getApi?.().ajax.reload();
                toast.success('تم استعادة الفرقة بنجاح');
            }
        });
    };

    const handleDeletePermanent = (teamId: number) => {
        setTeamToDeleteId(teamId);
        setIsDeleteDialogOpen(true);
    };

    const confirmDeletePermanent = () => {
        if (!teamToDeleteId) return;
        router.delete(route('teams.destroy', teamToDeleteId), {
            onSuccess: () => {
                tableRef.current?.getApi?.().ajax.reload();
                toast.success('تم حذف الفرقة نهائياً');
                setIsDeleteDialogOpen(false);
                setTeamToDeleteId(null);
            }
        });
    };

    const handleEditResultClick = (member: any, teamId: number) => {
        setSelectedMember(member);
        setEditResultTeamId(teamId);
        setNewResultValue(member.result || '');
        setIsEditResultModalOpen(true);
    };

    const handleEditResultSubmit = () => {
        if (!selectedMember || !editResultTeamId) return;
        setIsSavingResult(true);

        router.post(route('teams.save-results', editResultTeamId), {
            results: { [selectedMember.id]: newResultValue }
        }, {
            onSuccess: () => {
                setIsSavingResult(false);
                setIsEditResultModalOpen(false);
                tableRef.current?.getApi?.().ajax.reload();
                toast.success('تم تحديث النتيجة بنجاح');
            },
            onError: () => {
                setIsSavingResult(false);
                toast.error('حدث خطأ أثناء تحديث النتيجة');
            }
        });
    };

    const [search, setSearch] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    });

    const searchRef = useRef(search);

    // Sync refs with state
    useEffect(() => {
        searchRef.current = search;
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

    const handleViewMembers = async (rowData: any) => {
        setViewTeamContent(rowData);
        setViewTeamMembers([]);
        setIsViewMembersModalOpen(true);
        try {
            const response = await fetch(route('teams.members', rowData.id));
            const members = await response.json();
            setViewTeamMembers(members);
        } catch (error) {
            toast.error('حدث خطأ أثناء تحميل الأفراد');
        }
    };

    return (
        <div className="space-y-6">
            <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md dark:bg-slate-900/80 overflow-hidden rounded-3xl group text-right">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-6 bg-gradient-to-l from-slate-50 to-white dark:from-slate-800 dark:to-slate-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-slate-600 dark:text-slate-400 font-bold text-xl">
                                <Archive />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 text-right">أرشيف الفرق</CardTitle>
                                <CardDescription className="text-right">عرض واستعادة الفرق المؤرشفة والمنتهية</CardDescription>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="flex-1 relative">
                            <Input
                                type="text"
                                placeholder="ابحث في الأرشيف..."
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
                                d.status = 'archived';
                                d.custom_search = searchRef.current;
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
                                title: 'اسم الفرقة',
                                data: 'type',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[120px]',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'رقم الدورة',
                                data: 'course_number',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[100px]',
                                render: (data: any) => data ? toArabicNumerals(data) : '-'
                            },
                            {
                                title: 'مكان الانعقاد',
                                data: 'location',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[150px]',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'تاريخ البداية',
                                data: 'start_date',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[120px]',
                                render: (data: any) => formatDateArabic(data)
                            },
                            {
                                title: 'تاريخ الانتهاء',
                                data: 'end_date',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[120px]',
                                render: (data: any) => formatDateArabic(data)
                            },
                            {
                                title: 'الأفراد',
                                data: 'personnel_count',
                                className: 'text-center',
                                searchable: false,
                                orderable: false,
                                render: (data: any) => (
                                    `<button class="view-members-archive-btn p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-200 transition-all shadow-sm group/eye" title="عرض الأعضاء">
                                        <div class="flex items-center gap-2">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            <span class="font-bold text-sm">${toArabicNumerals(data)}</span>
                                        </div>
                                    </button>`
                                )
                            },
                            ...(can('restore-teams') || can('delete-teams') ? [{
                                title: 'الإجراءات',
                                data: 'id',
                                className: 'text-center min-w-[180px]',
                                orderable: false,
                                render: (id: any) => {
                                    return `
                                        <div class="flex items-center justify-center gap-2">
                                            ${can('restore-teams') ? `
                                            <button class="restore-team-btn p-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-600 hover:text-white border border-green-200 transition-all shadow-sm" title="استعادة">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                            </button>` : ''}
                                            ${can('delete-teams') ? `
                                            <button class="delete-team-btn p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 transition-all shadow-sm" title="حذف نهائي">
                                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>` : ''}
                                        </div>
                                    `;
                                }
                            }] : [])
                        ]}
                        onDraw={() => {
                            document.querySelectorAll('.restore-team-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleRestoreClick(row);
                                };
                            });
                            document.querySelectorAll('.delete-team-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleDeletePermanent(row.id);
                                };
                            });
                            document.querySelectorAll('.view-members-archive-btn').forEach((btn: any) => {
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

            {/* مودال استعادة الفرقة */}
            <Dialog open={isRestoreModalOpen} onOpenChange={setIsRestoreModalOpen}>
                <DialogContent className="max-w-md rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-green-600 to-green-700 p-6 text-white text-right">
                        <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                            استعادة الفرقة
                            <RotateCcw className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-green-50 mt-1">
                            هل أنت متأكد من استعادة فرقة "{selectedTeam?.name}"؟ سيتم نقلها إلى قائمة الفرق النشطة.
                        </DialogDescription>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="restore_date" className="text-right block font-bold">تاريخ انتهاء جديد (اختياري)</Label>
                            <MyDatePicker
                                value={newEndDate}
                                onChange={(date) => setNewEndDate(date)}
                            />
                        </div>

                        <DialogFooter className="flex-row-reverse gap-3 pt-4">
                            <Button
                                onClick={handleRestoreSubmit}
                                className="flex-1 bg-green-600 hover:bg-green-700 h-12 rounded-2xl shadow-lg shadow-green-500/20"
                            >
                                تأكيد الاستعادة
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setIsRestoreModalOpen(false)}
                                className="px-8 h-12 rounded-2xl border-slate-200"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            {/* مودال تعديل النتيجة للفرد */}
            <Dialog open={isEditResultModalOpen} onOpenChange={setIsEditResultModalOpen}>
                <DialogContent className="max-w-md rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-blue-600 to-blue-700 p-6 text-white text-right">
                        <DialogTitle className="text-xl font-bold flex items-center justify-end gap-3">
                            تعديل نتيجة الفرد
                            <Edit2 className="w-5 h-5" />
                        </DialogTitle>
                        <DialogDescription className="text-blue-50 mt-1 text-right">
                            تعديل نتيجة الفرد: {selectedMember?.rank?.title} / {selectedMember?.name}
                        </DialogDescription>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="member_result" className="text-right block font-bold">النتيجة</Label>
                            <Input
                                id="member_result"
                                value={newResultValue}
                                onChange={(e) => setNewResultValue(e.target.value)}
                                placeholder="أدخل النتيجة الجديدة (مثال: اجتاز / 90%)"
                                className="h-12 rounded-xl text-right"
                            />
                        </div>

                        <DialogFooter className="flex-row-reverse gap-3 pt-4">
                            <Button
                                onClick={handleEditResultSubmit}
                                disabled={isSavingResult}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 h-12 rounded-2xl shadow-lg shadow-blue-500/20"
                                type="button"
                            >
                                {isSavingResult ? 'جاري الحفظ...' : 'حفظ النتيجة'}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setIsEditResultModalOpen(false)}
                                className="px-8 h-12 rounded-2xl border-slate-200"
                                type="button"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent dir="rtl" className="max-w-md rounded-2xl border-0 shadow-xl p-6">
                    <AlertDialogHeader className="text-right">
                        <AlertDialogTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            تأكيد الحذف النهائي
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-500 dark:text-slate-400 mt-2">
                            هل أنت متأكد من حذف هذه الفرقة نهائياً من الأرشيف؟ لا يمكن استعادة البيانات بعد هذا الإجراء.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-6 flex flex-row-reverse gap-3">
                        <AlertDialogAction
                            onClick={confirmDeletePermanent}
                            className="bg-red-500 hover:bg-red-600 text-white font-semibold h-11 px-6 rounded-xl transition-colors"
                        >
                            نعم، أحذف نهائياً
                        </AlertDialogAction>
                        <AlertDialogCancel
                            onClick={() => {
                                setIsDeleteDialogOpen(false);
                                setTeamToDeleteId(null);
                            }}
                            className="h-11 px-6 rounded-xl border-slate-200 hover:bg-slate-50 transition-colors"
                        >
                            إلغاء
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <ViewMembersDialog
                isOpen={isViewMembersModalOpen}
                onClose={() => setIsViewMembersModalOpen(false)}
                team={viewTeamContent}
                members={viewTeamMembers}
                theme="slate"
                subtitle="عرض وتعديل نتائج قائمة الأفراد المنضمين لهذه الفرقة (أرشيف)"
                renderAction={(member) => (
                    <button
                        onClick={() => handleEditResultClick(member, viewTeamContent?.id)}
                        className="p-1 px-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white dark:bg-blue-900/30 dark:hover:bg-blue-800 transition-all ml-1 w-full text-center flex justify-center items-center gap-1 shadow-sm"
                        title="تعديل النتيجة"
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold">تعديل</span>
                    </button>
                )}
            />
        </div>
    );
}
