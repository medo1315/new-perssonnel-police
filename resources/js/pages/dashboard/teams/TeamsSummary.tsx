import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { router } from '@inertiajs/react';
import { Users, GraduationCap, Search, Eye, Pencil, Trash2 } from 'lucide-react';
import { toArabicNumerals } from '@/lib/utils';
import { route } from 'ziggy-js';
import { Input } from '@/components/ui/input';
import { COURSE_TYPE_NAMES } from '@/types/course-types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import axios from 'axios';

export function TeamsSummary() {
    const [stats, setStats] = useState<any[]>([]);
    const [courseTypes, setCourseTypes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Edit/Delete state
    const [editingType, setEditingType] = useState<any | null>(null);
    const [deletingType, setDeletingType] = useState<any | null>(null);
    const [editFormData, setEditFormData] = useState({ name: '', code: '' });

    const fetchData = useCallback(async () => {
        try {
            const [statsRes, typesRes] = await Promise.all([
                fetch(route('teams.statistics'), {
                    headers: {
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    credentials: 'include'
                }),
                fetch(route('course-types.index'), {
                    headers: {
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    credentials: 'include'
                })
            ]);
            const statsData = await statsRes.json();
            const typesData = await typesRes.json();
            setStats(statsData);
            setCourseTypes(typesData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleEditClick = (e: React.MouseEvent, typeObj: any) => {
        e.stopPropagation();
        setEditingType(typeObj);
        setEditFormData({
            name: typeObj.name || '',
            code: typeObj.code || ''
        });
    };

    const handleDeleteClick = (e: React.MouseEvent, typeObj: any) => {
        e.stopPropagation();
        setDeletingType(typeObj);
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.patch(route('course-types.update', { courseType: editingType.id }), editFormData);
            toast.success('تم تحديث نوع الفرقة بنجاح');
            setEditingType(null);
            fetchData();
        } catch (error: any) {
            const message = error.response?.data?.message || 'حدث خطأ أثناء التحديث';
            toast.error(message);
        }
    };

    const handleDelete = async () => {
        try {
            await axios.delete(route('course-types.destroy', { courseType: deletingType.id }));
            toast.success('تم حذف نوع الفرقة بنجاح');
            setDeletingType(null);
            fetchData();
        } catch (error: any) {
            const message = error.response?.data?.error || 'حدث خطأ أثناء الحذف';
            toast.error(message);
        }
    };

    const getCountForType = (type: string) => {
        const stat = stats.find(s => s.type === type);
        return stat ? stat.total : 0;
    };

    const filteredTypes = courseTypes.filter(typeObj => {
        const type = typeObj.code || typeObj.name;
        const name = COURSE_TYPE_NAMES[typeObj.code] || typeObj.name;
        return name.toLowerCase().includes(searchQuery.toLowerCase()) || type.toLowerCase().includes(searchQuery.toLowerCase());
    }).sort((a, b) => getCountForType(b.code || b.name) - getCountForType(a.code || a.name));

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 font-bold">جاري تحميل البيانات...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            <div className="relative max-w-2xl mx-auto">
                <Input
                    placeholder="ابحث عن نوع فرقة محدد..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-right pr-12 h-12 rounded-xl border-slate-200 shadow-sm"
                />
                <Search className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredTypes.map((typeObj) => {
                    const type = typeObj.code || typeObj.name;
                    const count = getCountForType(type);

                    return (
                        <Card
                            key={type}
                            onClick={() => router.visit(route('teams.personnel-by-type', { type }))}
                            className={`group border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm transition-all duration-300 rounded-2xl overflow-hidden cursor-pointer relative ${count > 0
                                ? 'hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500'
                                : 'opacity-75 hover:opacity-100'
                                }`}
                        >
                            <CardContent className="p-6 space-y-4">
                                {/* Actions Area */}
                                <div className="absolute top-3 left-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <button
                                        onClick={(e) => handleEditClick(e, typeObj)}
                                        className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white dark:bg-slate-700 dark:text-blue-400 rounded-lg transition-colors border border-blue-100 dark:border-slate-600"
                                        title="تعديل"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteClick(e, typeObj)}
                                        className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white dark:bg-slate-700 dark:text-red-400 rounded-lg transition-colors border border-red-100 dark:border-slate-600"
                                        title="حذف"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                {/* Icon mimicking the ledger grid icon */}
                                <div className={`flex items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 mx-auto ${count > 0
                                    ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-500 group-hover:text-white'
                                    }`}>
                                    <GraduationCap className="w-8 h-8" />
                                </div>

                                {/* Title centered */}
                                <div className="w-full flex justify-center">
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-center line-clamp-2 h-14 leading-snug">
                                        {COURSE_TYPE_NAMES[typeObj.code] || typeObj.name}
                                    </h3>
                                </div>

                                {/* Stats mimicking ledger grid stats */}
                                <div className="flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                                    <div className="flex items-center gap-1">
                                        <Users className="w-4 h-4 text-blue-500" />
                                        <span className="text-blue-600 dark:text-blue-400 font-bold">{toArabicNumerals(count)}</span>
                                        <span>فرد</span>
                                    </div>
                                    <span className="text-slate-300">•</span>
                                    <div className="flex items-center gap-1">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${count > 0
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                            }`}>
                                            {count > 0 ? 'مسجل' : 'فارغ'}
                                        </span>
                                    </div>
                                </div>

                                {/* Action mimicking ledger grid button */}
                                <div className="pt-2">
                                    <Button
                                        variant="outline"
                                        className="w-full gap-2 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 hover:border-blue-300 transition-all rounded-xl border-slate-200"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.visit(route('teams.personnel-by-type', { type }));
                                        }}
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>عرض التفاصيل</span>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editingType} onOpenChange={(open) => !open && setEditingType(null)}>
                <DialogContent className="max-w-md w-[95vw] rounded-2xl" dir="rtl">
                    <form onSubmit={handleUpdate}>
                        <DialogHeader className="text-right">
                            <DialogTitle className="text-xl font-bold">تعديل نوع الفرقة</DialogTitle>
                            <DialogDescription>
                                قم بتعديل مسمى أو كود نوع الفرقة.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-center block">اسم الفرقة</Label>
                                <Input
                                    id="name"
                                    value={editFormData.name}
                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                    className="text-center h-12 rounded-xl"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="code" className="text-right block">كود الفرقة</Label>
                                <Input
                                    id="code"
                                    value={editFormData.code}
                                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                                    className="text-right h-12 rounded-xl"
                                />
                            </div>
                        </div>
                        <DialogFooter className="gap-2 flex-row-reverse sm:justify-start">
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 h-11 px-8 rounded-xl font-bold">
                                حفظ التعديلات
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setEditingType(null)} className="h-11 rounded-xl">
                                إلغاء
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deletingType} onOpenChange={(open) => !open && setDeletingType(null)}>
                <AlertDialogContent className="max-w-md w-[95vw] rounded-2xl" dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-right text-xl font-bold">تأكيد الحذف</AlertDialogTitle>
                        <AlertDialogDescription className="text-right text-slate-500">
                            هل أنت متأكد من حذف نوع الفرقة "{deletingType?.name}"؟ هذا الإجراء لا يمكن التراجع عنه.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex flex-row-reverse gap-2 mt-4 sm:justify-start">
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-xl h-11 px-6 font-bold"
                        >
                            تأكيد الحذف
                        </AlertDialogAction>
                        <AlertDialogCancel className="rounded-xl h-11 px-6 font-bold border-slate-200">
                            إلغاء
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
