import { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Archive, RotateCcw, Trash2, Download, Edit2 } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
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

    const formatMembersList = (members: any[]) => {
        if (!members || members.length === 0) {
            return '<div class="p-4 text-center text-slate-500">لا يوجد أفراد مسجلين في هذه الفرقة</div>';
        }

        return `
            <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl m-2 border border-slate-200/60 dark:border-slate-700">
                <div class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200/50 dark:border-slate-700/50">
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-300">أفراد الفرقة (أرشيف)</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-bold">${toArabicNumerals(members.length)} فرد</span>
                </div>
                <div class="max-h-[350px]" style="scrollbar-width: thin;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px; padding-right: 4px;">
                        ${members.map((member, index) => `
                            <div class="flex items-center gap-2.5 py-2.5 px-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow transition-all group">
                                <span class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs font-bold flex items-center justify-center flex-shrink-0 leading-none pt-[6px] pr-[-1px]">${toArabicNumerals(index + 1)}</span>
                                <a href="${route('personnel.view', member.id)}" class="text-xs font-bold text-slate-700 dark:text-slate-200 truncate flex-1 min-w-0 group-hover:text-blue-600 transition-colors">${member.rank?.title || ''} / ${member.name}</a>
                                <span class="text-[11px] font-medium text-slate-500 flex-shrink-0 font-mono">${toArabicNumerals(member.police_number)}</span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold flex-shrink-0 ${member.result ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-500 border border-amber-100'}">${member.result || 'لم ترصد'}</span>
                                <button class="edit-member-result-btn p-1 rounded text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all flex-shrink-0 ml-1" 
                                        data-member-id="${member.id}" 
                                        data-member-name="${member.name}" 
                                        data-member-rank="${member.rank?.title || ''}"
                                        data-current-result="${member.result || ''}">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    };

    const handleToggleMembers = async (btn: HTMLElement, rowData: any) => {
        const api = tableRef.current.getApi();
        const tr = btn.closest('tr');
        if (!tr) return;
        const row = api.row(tr);

        if (row.child.isShown()) {
            row.child.hide();
            tr.classList.remove('shown');
            btn.classList.remove('bg-blue-600', 'text-white');
            btn.classList.add('bg-blue-50', 'text-blue-600');
        } else {
            row.child('<div class="p-4 text-center text-blue-600 animate-pulse font-bold">جاري تحميل الأفراد...</div>').show();
            tr.classList.add('shown');
            btn.classList.remove('bg-blue-50', 'text-blue-600');
            btn.classList.add('bg-blue-600', 'text-white');

            try {
                const response = await fetch(route('teams.members', rowData.id));
                const members = await response.json();
                const childContent = formatMembersList(members);
                row.child(childContent).show();

                // Add listeners to edit buttons in the child row
                setTimeout(() => {
                    const childRow = tr.nextElementSibling;
                    if (childRow) {
                        childRow.querySelectorAll('.edit-member-result-btn').forEach((btn: any) => {
                            btn.onclick = () => {
                                handleEditResultClick({
                                    id: btn.getAttribute('data-member-id'),
                                    name: btn.getAttribute('data-member-name'),
                                    rank: { title: btn.getAttribute('data-member-rank') },
                                    result: btn.getAttribute('data-current-result')
                                }, rowData.id);
                            };
                        });
                    }
                }, 0);
            } catch (error) {
                row.child('<div class="p-4 text-center text-red-600 font-bold">حدث خطأ أثناء تحميل الأفراد</div>').show();
            }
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
                        <div className="flex-1">
                            <Input
                                type="text"
                                placeholder="ابحث في الأرشيف..."
                                onChange={(e) => {
                                    const api = tableRef.current?.getApi?.();
                                    if (api) api.search(e.target.value).draw();
                                }}
                                className="h-12 text-right"
                            />
                        </div>
                    </div>
                    <CustomDataTable
                        ref={tableRef}
                        ajax={{
                            url: route('teams.data'),
                            data: { status: 'archived' }
                        }}
                        options={{
                            layout: {
                                topStart: 'buttons',
                            },
                            buttons: ['pdf', 'print'],
                            searching: true,
                            ordering: true,
                            pageLength: 10,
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
                                title: 'مكان الانعقاد',
                                data: 'location',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[150px]',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'تاريخ البداية',
                                data: 'start_date',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[120px]',
                                render: (data: any) => data ? toArabicNumerals(data.split('T')[0]) : '-'
                            },
                            {
                                title: 'تاريخ الانتهاء',
                                data: 'end_date',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400 min-w-[120px]',
                                render: (data: any) => data ? toArabicNumerals(data.split('T')[0]) : '-'
                            },
                            {
                                title: 'الأفراد',
                                data: 'personnel_count',
                                className: 'text-center',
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
                                    handleToggleMembers(btn as HTMLElement, row);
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
        </div>
    );
}
