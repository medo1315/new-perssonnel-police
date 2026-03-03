import { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { CustomDataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle2, Archive, Download, Save, Users, X } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { route } from 'ziggy-js';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { usePermissions } from '@/hooks/usePermissions';

export function TeamsCompleted() {
    const { can } = usePermissions();
    const tableRef = useRef<any>(null);
    const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    const [results, setResults] = useState<{ [key: number]: string }>({});
    const [processing, setProcessing] = useState(false);

    const handleManageResults = async (team: any) => {
        setSelectedTeam(team);
        try {
            const response = await fetch(route('teams.members', team.id));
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
        setProcessing(true);
        router.post(route('teams.save-results', selectedTeam.id), {
            results: results
        }, {
            onSuccess: () => {
                setProcessing(false);
                setIsResultsModalOpen(false);
                tableRef.current?.getApi?.().ajax.reload();
                toast.success('تم حفظ النتائج بنجاح');
            },
            onError: () => {
                setProcessing(false);
                toast.error('حدث خطأ أثناء حفظ النتائج');
            }
        });
    };



    const formatMembersList = (members: any[]) => {
        if (!members || members.length === 0) {
            return '<div class="p-4 text-center text-slate-500">لا يوجد أفراد مسجلين</div>';
        }

        return `
            <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl m-2 border border-slate-200/60 dark:border-slate-700">
                <div class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200/50 dark:border-slate-700/50">
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-300">أفراد الفرقة المكتملة</span>
                    <span class="px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-[11px] font-bold">${toArabicNumerals(members.length)} فرد</span>
                </div>
                <div class="max-h-[350px]" style="scrollbar-width: thin;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px; padding-right: 4px;">
                        ${members.map((member, index) => `
                            <div class="flex items-center gap-2.5 py-2.5 px-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow transition-all">
                                <span class="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-bold flex items-center justify-center flex-shrink-0 leading-none pt-[6px] pr-[-1px]">${toArabicNumerals(index + 1)}</span>
                                <span class="text-xs font-bold text-slate-700 dark:text-slate-200 truncate flex-1 min-w-0">${member.rank?.title || ''} / ${member.name}</span>
                                <span class="text-[11px] font-medium text-slate-500 flex-shrink-0 font-mono">${toArabicNumerals(member.police_number)}</span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold flex-shrink-0 ${member.result ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-amber-50 text-amber-500 border border-amber-100'}">${member.result || 'لم ترصد'}</span>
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
                row.child(formatMembersList(members)).show();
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
                            <div className="w-12 h-12 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-green-600 dark:text-green-400 font-bold text-xl">
                                <CheckCircle2 />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100 text-right">الفرق المكتملة</CardTitle>
                                <CardDescription className="text-right">رصد نتائج الأفراد ونقل الفرق للأرشيف</CardDescription>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="flex-1">
                            <Input
                                type="text"
                                placeholder="ابحث في الفرق المكتملة..."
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
                            data: { status: 'completed' }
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
                                data: 'name',
                                className: 'font-bold text-slate-700 dark:text-slate-300 min-w-[180px] text-right',
                            },
                            {
                                title: 'النوع',
                                data: 'type',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'مكان الانعقاد',
                                data: 'location',
                                className: 'text-center font-bold text-slate-600 dark:text-slate-400',
                                render: (data: any) => data || '-'
                            },
                            {
                                title: 'الأفراد',
                                data: 'personnel_count',
                                className: 'text-center',
                                render: (data: any) => (
                                    `<button class="view-members-completed-btn p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-200 transition-all shadow-sm" title="عرض الأعضاء">
                                        <div class="flex items-center gap-2">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            <span class="font-bold text-sm text-right">${toArabicNumerals(data)}</span>
                                        </div>
                                    </button>`
                                )
                            },
                            ...(can('save-team-results') ? [{
                                title: 'الإجراءات',
                                data: 'id',
                                className: 'text-center min-w-[200px]',
                                orderable: false,
                                render: (id: any) => {
                                    return `
                                        <div class="flex items-center justify-center gap-2">
                                            <button class="manage-results-btn px-4 py-2 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white border border-orange-200 transition-all shadow-sm font-bold text-xs" title="رصد النتائج">
                                                رصد النتائج
                                            </button>
                                        </div>
                                    `;
                                }
                            }] : [])
                        ]}
                        onDraw={() => {
                            document.querySelectorAll('.manage-results-btn').forEach((btn: any) => {
                                btn.onclick = () => {
                                    const row = tableRef.current.getApi().row(btn.closest('tr')).data();
                                    handleManageResults(row);
                                };
                            });

                            document.querySelectorAll('.view-members-completed-btn').forEach((btn: any) => {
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

            <Dialog open={isResultsModalOpen} onOpenChange={setIsResultsModalOpen}>
                <DialogContent className="max-w-4xl rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                    <div className="bg-gradient-to-l from-orange-600 to-orange-700 p-6 text-white text-right">
                        <DialogTitle className="text-2xl font-bold flex items-center justify-end gap-3">
                            رصد نتائج الفرقة
                            <Save className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-orange-100 mt-1">
                            أدخل نتائج الأفراد في فرقة "{selectedTeam?.name}"
                        </DialogDescription>
                    </div>

                    <div className="p-6">
                        <div className="max-h-[500px] overflow-y-auto space-y-3 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                            {teamMembers.map((member) => (
                                <div key={member.id} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-bold">
                                        {member.rank?.title?.charAt(0) || 'ف'}
                                    </div>
                                    <div className="flex-1 text-right">
                                        <div className="font-bold text-slate-800 dark:text-slate-100">{member.rank?.title || ''} / {member.name}</div>
                                        <div className="text-xs text-slate-500">{toArabicNumerals(member.police_number)}</div>
                                    </div>
                                    <div className="w-64">
                                        <Label className="text-right block mb-1 text-[10px] font-bold text-slate-400">
                                            {selectedTeam?.type === 'un_mission' ? 'القرار الوزاري' : 'النتيجة'}
                                        </Label>
                                        <Input
                                            value={results[member.id] || ''}
                                            onChange={(e) => setResults({ ...results, [member.id]: e.target.value })}
                                            placeholder={selectedTeam?.type === 'un_mission' ? 'رقم القرار الوزاري' : 'رصد النتيجة (مثال: ناجح)'}
                                            className="text-right h-10 rounded-xl"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <DialogFooter className="flex-row-reverse gap-3 mt-6">
                            <Button
                                onClick={handleSaveResults}
                                disabled={processing}
                                className="flex-1 bg-orange-600 hover:bg-orange-700 h-12 rounded-2xl shadow-lg shadow-orange-500/20 gap-2"
                            >
                                <Save className="w-5 h-5" />
                                <span>حفظ النتائج</span>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setIsResultsModalOpen(false)}
                                className="px-8 h-12 rounded-2xl border-slate-200"
                            >
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
