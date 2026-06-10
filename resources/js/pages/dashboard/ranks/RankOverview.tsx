import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Shield, Users, Star, Award, Medal, Crown, Zap, Target, ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import rankcat1 from '../../../assets/ran-cat-1.png'
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { router, usePage } from '@inertiajs/react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { route } from 'ziggy-js';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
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
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import { toast } from 'sonner';
import ImageInput from '@/components/ui/addImage';
import { Rank, RankCategory, SharedData } from '@/types';
import { toArabicNumerals } from '@/lib/utils';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { usePermissions } from '@/hooks/usePermissions';

interface RankFormData {
  name: string;
  color: string;
  rank_category_id: string;
  image: File | null;
  promotion_interval_years: string;
}

interface RankOption {
  value: string;
  label: string;
}

export default function RankOverview() {
  const { can } = usePermissions();
  const { url, props } = usePage<any>();
  const { auth, rankCategories = [] } = props;
  const RANK_CATEGORIES = rankCategories;
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditCategoryDialog, setOpenEditCategoryDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryInterval, setCategoryInterval] = useState<string>('');
  const [categoryTitle, setCategoryTitle] = useState<string>('');

  // Rank edit/delete state
  const [openEditRankDialog, setOpenEditRankDialog] = useState(false);
  const [editingRank, setEditingRank] = useState<Rank | null>(null);
  const [editRankData, setEditRankData] = useState<RankFormData>({
    name: '',
    color: '#3b82f6',
    rank_category_id: '',
    image: null,
    promotion_interval_years: '',
  });
  const [deleteRankId, setDeleteRankId] = useState<number | null>(null);
  const [deleteRankTitle, setDeleteRankTitle] = useState<string>('');

  // Derive selectedCategory from Inertia URL to keep history natively in sync
  const [urlPath, urlQuery] = url.split('?');
  const params = new URLSearchParams(urlQuery || '');
  const selectedCategory = params.get('category');

  // حساب إجمالي عدد الأفراد من كل الفئات
  const totalPersonnel = RANK_CATEGORIES.reduce((total: number, category: RankCategory) => {
    const categoryCount = category.ranks?.reduce((sum: number, rank: Rank) => sum + (rank.personnel_count ?? 0), 0) ?? 0;
    return total + categoryCount;
  }, 0);

  // Form state
  const [formData, setFormData] = useState<RankFormData>({
    name: '',
    color: '#3b82f6',
    rank_category_id: '',
    image: null,
    promotion_interval_years: '',
  });

  // Rank options for select
  const [rankCategoryOptions] = useState<RankOption[]>(rankCategories.map((category: RankCategory) => ({
    value: category.id,
    label: category.title
  })));

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle rank category selection change
  const handleRankCategoryChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      rank_category_id: value
    }));
  };

  // Handle image change
  const handleImageChange = (file: File) => {
    setFormData(prev => ({
      ...prev,
      image: file
    }));
  };

  // Handle form submission
  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.rank_category_id) {
      toast.error('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    router.post(route('rank-store'), {
      name: formData.name,
      color: formData.color,
      rank_category_id: formData.rank_category_id,
      icon: formData.image,
      promotion_interval_years: formData.promotion_interval_years || null,
    }, {
      onSuccess: () => {
        setFormData({
          name: '',
          color: '#3b82f6',
          rank_category_id: '',
          image: null,
          promotion_interval_years: '',
        });
        setOpenAddDialog(false);
        toast.success('تمت إضافة الدرجة بنجاح');
        router.reload({ only: ['rankCategories'] });
      },
      onError: (errors: any) => {
        console.error('Validation errors:', errors);
        if (errors.name) {
          toast.error(Array.isArray(errors.name) ? errors.name[0] : errors.name);
        } else if (errors.color) {
          toast.error(Array.isArray(errors.color) ? errors.color[0] : errors.color);
        } else if (errors.rank_category_id) {
          toast.error(Array.isArray(errors.rank_category_id) ? errors.rank_category_id[0] : errors.rank_category_id);
        } else if (errors.icon) {
          toast.error(Array.isArray(errors.icon) ? errors.icon[0] : errors.icon);
        }
      },
    });
  };

  // --- Rank Edit ---
  const handleEditRank = (rank: Rank) => {
    setEditingRank(rank);
    setEditRankData({
      name: rank.title,
      color: rank.color || '#3b82f6',
      rank_category_id: String(rank.rank_category_id),
      image: null,
      promotion_interval_years: (rank as any).promotion_interval_years?.toString() || '',
    });
    setOpenEditRankDialog(true);
  };

  const handleUpdateRank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRank) return;

    router.post(route('rank.update', editingRank.id), {
      name: editRankData.name,
      color: editRankData.color,
      rank_category_id: editRankData.rank_category_id,
      icon: editRankData.image,
      promotion_interval_years: editRankData.promotion_interval_years || null,
    }, {
      onSuccess: () => {
        setOpenEditRankDialog(false);
        setEditingRank(null);
        toast.success('تم تحديث الدرجة بنجاح');
        router.reload({ only: ['rankCategories'] });
      },
      onError: (errors: any) => {
        const first = Object.values(errors)[0];
        toast.error(Array.isArray(first) ? first[0] : (first as string));
      },
    });
  };

  // --- Rank Delete ---
  const handleDeleteRank = () => {
    if (!deleteRankId) return;
    router.delete(route('rank.destroy', deleteRankId), {
      onSuccess: () => {
        setDeleteRankId(null);
        toast.success('تم حذف الدرجة بنجاح');
        router.reload({ only: ['rankCategories'] });
      },
      onError: () => {
        setDeleteRankId(null);
        toast.error('لا يمكن حذف هذه الدرجة لأنها تحتوي على أفراد مسجلين');
      },
    });
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setCategoryTitle(category.title);
    setCategoryInterval(category.promotion_interval_years?.toString() || '');
    setOpenEditCategoryDialog(true);
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    router.post(route('rank-category.update', editingCategory.id), {
      title: categoryTitle,
      promotion_interval_years: categoryInterval,
    }, {
      onSuccess: () => {
        setOpenEditCategoryDialog(false);
        toast.success('تم تحديث الفئة بنجاح');
        router.reload({ only: ['rankCategories'] });
      }
    });
  };

  const getRankStyle = (index: number) => {
    const colors = [
      { bg: 'from-blue-500 to-blue-600', badge: 'bg-blue-100 text-blue-800 border-blue-300', icon: Shield, glow: 'shadow-blue-500/30' },
      { bg: 'from-blue-600 to-blue-700', badge: 'bg-blue-100 text-blue-800 border-blue-300', icon: Medal, glow: 'shadow-blue-500/30' },
      { bg: 'from-blue-400 to-blue-500', badge: 'bg-blue-100 text-blue-800 border-blue-300', icon: Award, glow: 'shadow-blue-500/30' },
      { bg: 'from-indigo-500 to-blue-600', badge: 'bg-indigo-100 text-indigo-800 border-indigo-300', icon: Shield, glow: 'shadow-indigo-500/30' },
    ];
    return colors[index % colors.length];
  };

  const handleRankClick = (rankIdOrTitle: string) => {
    // If it's a numeric ID (real rank), go to the new dedicated force page
    if (!isNaN(Number(rankIdOrTitle)) && rankIdOrTitle !== '') {
      router.visit(route('rank.force', rankIdOrTitle));
    } else {
      // If it's a string title (extra/ad-hoc rank), fall back to the filtered management page
      router.visit(`${route('persons.index')}?rank=${encodeURIComponent(rankIdOrTitle)}`);
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    router.get(
      route('rank-overview'),
      { category: categoryId },
      { preserveState: true, preserveScroll: true }
    );
  };

  const handleSecretReportsByCategory = (category: RankCategory) => {
    router.visit(route('ledgers.view', {
      id: 'secret-reports-ledger',
      rank_category_id: category.id,
      rank_category_title: category.title,
    }));
  };

  const handleBackToCategories = () => {
    router.get(route('rank-overview'), {}, { replace: true });
  };

  const currentCategory = RANK_CATEGORIES.find((cat: any) => String(cat.id) === String(selectedCategory));

  const extraSecurityRanks: string[] =
    selectedCategory === 'security-assistants' && currentCategory
      ? Array.from(
        new Set(
          (auth.user.personnel as any[])
            .map((p: any) => p.rank)
            .filter((r: string) =>
              r.includes('معاون أمن') && !currentCategory?.ranks.some((rank: Rank) => rank.title === r)
            )
        )
      ) as string[]
      : [];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto" dir="rtl">
        <PageGradientHeader
          title={selectedCategory ? currentCategory?.title || 'درجات الأفراد' : 'درجات الأفراد'}
          description={selectedCategory ? 'عرض الدرجات التابعة للفئة' : 'عرض جميع فئات الدرجات'}
          className="rounded-[2rem] p-1 md:p-1 mb-10"
          pageInfo={{
            title: 'إدارة الرتب والدرجات',
            description: 'هذه الصفحة مخصصة لعرض وإدارة التسلسل الهرمي للرتب وفئات الدرجات العسكرية والمدنية.',
            sections: [
              {
                title: 'التصنيفات والدرجات',
                items: [
                  'عرض الفئات: تعرض الصفحة فئات الرتب الأساسية. بالضغط على أي فئة يمكنك رؤية كافة الدرجات المندرجة تحتها.',
                  'إحصائيات القوة: تشاهد بجوار كل فئة أو درجة عدد الأفراد المنتمين إليها لسهولة حصر وتوزيع القوة.',
                  'إضافة درجات: من خلال زر "إضافة درجة" تستطيع تعريف درجات جديدة وتحديد ألوانها لتسهيل تمييزها بصرياً.'
                ]
              },
              {
                title: 'التعديل والعودة',
                items: [
                  'بإمكانك ربط كل درجة بفئة معينة للتحكم في عرضها وتعديل ألوانها.',
                  'العودة السهلة: زر "عودة لفئات الدرجات" يعيدك فوراً للقائمة الرئيسية للفئات.'
                ]
              }
            ],
            tips: [
              'استخدم الألوان بذكاء عند إضافة درجة جديدة لتسهيل التمييز البصري لها في الجداول وباقي أجزاء النظام.'
            ]
          }}
        >
          <div className="relative bg-white/5 backdrop-blur-sm rounded-[1.9rem] p-4 md:p-6 flex flex-row items-center justify-between gap-4 overflow-x-auto lg:overflow-x-visible w-full">
            {!can('view-rank-overview') ? (
              <div className="flex-1 text-center py-4">
                <h2 className="text-xl font-bold text-white">عفواً، ليس لديك صلاحية لعرض الرتب</h2>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 flex-row flex-shrink-0">
                  <div className="flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-xl flex-shrink-0">
                    <Shield className="w-7 h-7 md:w-8 md:h-8 text-white" />
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <h1 className="text-xl md:text-2xl font-black text-white leading-tight">
                      {selectedCategory ? currentCategory?.title : 'درجات الأفراد'}
                    </h1>
                    <p className="text-blue-100 text-[10px] md:text-xs font-medium opacity-90">
                      {selectedCategory ? 'عرض الدرجات التابعة للفئة' : 'عرض جميع فئات الدرجات'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-row flex-shrink-0">
                  <div className="flex items-center gap-3 bg-black/10 backdrop-blur-md rounded-xl px-4 py-2.5 border border-white/10 shadow-inner">
                    <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center border border-white/20 flex-shrink-0">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-right whitespace-nowrap">
                      <p className="text-blue-200 text-[10px] md:text-xs font-bold mb-0">إجمالي عدد الأفراد</p>
                      <p className="text-xl md:text-2xl font-black text-white leading-none tracking-tighter">
                        {toArabicNumerals(totalPersonnel)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {can('add-rank') && (
                      <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
                        <DialogTrigger asChild>
                          <Button className="bg-white text-blue-700 hover:bg-blue-50 font-black gap-2 h-11 md:h-12 px-4 md:px-6 rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95 border-0 text-sm md:text-base whitespace-nowrap">
                            <Plus className="w-4 h-4 md:w-5 md:h-5" />
                            إضافة درجة
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
                          <form onSubmit={handleSubmitModal}>
                            <DialogHeader className="text-right">
                              <DialogTitle className="mr-4 text-right text-xl">إضافة درجة جديدة</DialogTitle>
                              <DialogDescription className="mr-4 text-right">
                                قم بإدخال بيانات الدرجة الجديدة
                              </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-4">
                              <ImageInput id="rank-image-add" onImageChange={handleImageChange} editable={true} />
                              <div className="space-y-2">
                                <Label htmlFor="name" className="text-right block font-bold">
                                  الاسم <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                  id="name"
                                  name="name"
                                  value={formData.name}
                                  onChange={handleInputChange}
                                  placeholder="أدخل اسم الدرجة"
                                  className="text-right h-11"
                                  required
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="color" className="text-right block font-bold">
                                  اللون <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                  type="color"
                                  id="color"
                                  name="color"
                                  value={formData.color}
                                  onChange={handleInputChange}
                                  className="h-11 w-full p-1 cursor-pointer bg-white"
                                />
                              </div>

                              <div className="space-y-2">
                                <Label className="text-right block font-bold">
                                  فئة الدرجة <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                  name="rank_category"
                                  options={rankCategoryOptions}
                                  value={formData.rank_category_id}
                                  onChange={handleRankCategoryChange}
                                  placeholder="اختر فئة الدرجة..."
                                  noOptionsMessage={() => 'لا توجد خيارات متاحة'}
                                  isRtl={true}
                                  isClearable={true}
                                />
                              </div>
                            </div>

                            <DialogFooter className="gap-2 pt-4 border-t">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenAddDialog(false)}
                                className="h-11 rounded-xl"
                              >
                                إلغاء
                              </Button>
                              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 h-11 rounded-xl px-8">
                                حفظ
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    )}

                    {selectedCategory && (
                      <div className="flex items-center gap-2">
                        {can('manage-ranks') && (
                          <Button
                            onClick={() => handleEditCategory(currentCategory)}
                            variant="outline"
                            className="bg-white/10 text-white border-white/20 hover:bg-white/20 font-bold gap-2 h-11 md:h-12 rounded-xl"
                          >
                            تعديل الفئة
                          </Button>
                        )}
                        <Button
                          onClick={handleBackToCategories}
                          variant="ghost"
                          className="text-white hover:bg-white/20 font-bold gap-2 h-11 md:h-12 rounded-xl"
                        >
                          عودة لفئات الدرجات
                          <ArrowLeft className="w-5 h-5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </PageGradientHeader>

        {/* Edit Category Dialog */}
        <Dialog open={openEditCategoryDialog} onOpenChange={setOpenEditCategoryDialog}>
          <DialogContent className="max-w-md" dir="rtl">
            <form onSubmit={handleUpdateCategory}>
              <DialogHeader className="text-right">
                <DialogTitle className="text-xl">تعديل فئة الدرجات</DialogTitle>
                <DialogDescription>
                  تعديل بيانات الفئة وإعدادات الترقية الذكية
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="font-bold">اسم الفئة</Label>
                  <Input
                    value={categoryTitle}
                    onChange={(e) => setCategoryTitle(e.target.value)}
                    className="text-right"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">مدة الترقية (بالسنوات)</Label>
                  <Input
                    type="number"
                    value={categoryInterval}
                    onChange={(e) => setCategoryInterval(e.target.value)}
                    placeholder="مثال: 4"
                    className="text-right"
                    min="1"
                  />
                  <p className="text-xs text-slate-500">
                    حدد عدد السنوات اللازمة للترقية التلقائية لهذه الفئة
                  </p>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenEditCategoryDialog(false)}
                >
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 font-bold">
                  حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Rank Dialog */}
        <Dialog open={openEditRankDialog} onOpenChange={setOpenEditRankDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <form onSubmit={handleUpdateRank}>
              <DialogHeader className="text-right">
                <DialogTitle className="mr-4 text-right text-xl">تعديل الدرجة</DialogTitle>
                <DialogDescription className="mr-4 text-right">
                  تعديل بيانات الدرجة وإعدادات الترقية
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <ImageInput
                  id="rank-image-edit"
                  onImageChange={(file: File) => setEditRankData(prev => ({ ...prev, image: file }))}
                  editable={true}
                  existingImage={editingRank?.icon || undefined}
                />
                <div className="space-y-2">
                  <Label className="text-right block font-bold">
                    الاسم <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={editRankData.name}
                    onChange={(e) => setEditRankData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="أدخل اسم الدرجة"
                    className="text-right h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right block font-bold">
                    اللون <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="color"
                    value={editRankData.color}
                    onChange={(e) => setEditRankData(prev => ({ ...prev, color: e.target.value }))}
                    className="h-11 w-full p-1 cursor-pointer bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right block font-bold">
                    فئة الدرجة <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    name="rank_category"
                    options={rankCategoryOptions}
                    value={editRankData.rank_category_id}
                    onChange={(val: string) => setEditRankData(prev => ({ ...prev, rank_category_id: val }))}
                    placeholder="اختر فئة الدرجة..."
                    noOptionsMessage={() => 'لا توجد خيارات متاحة'}
                    isRtl={true}
                    isClearable={true}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right block font-bold">
                    مدة الترقية المخصصة (بالسنوات)
                  </Label>
                  <Input
                    type="number"
                    value={editRankData.promotion_interval_years}
                    onChange={(e) => setEditRankData(prev => ({ ...prev, promotion_interval_years: e.target.value }))}
                    placeholder="اتركه فارغاً لاستخدام مدة الفئة"
                    className="text-right h-11"
                    min="1"
                  />
                  <p className="text-xs text-slate-500">
                    إذا تم تحديد مدة هنا، ستُستخدم بدلاً من مدة الفئة عند حساب استحقاق الترقية
                  </p>
                </div>
              </div>

              <DialogFooter className="gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenEditRankDialog(false)}
                  className="h-11 rounded-xl"
                >
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 h-11 rounded-xl px-8">
                  حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Rank Confirmation */}
        <AlertDialog open={deleteRankId !== null} onOpenChange={() => setDeleteRankId(null)}>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-right">تأكيد حذف الدرجة</AlertDialogTitle>
              <AlertDialogDescription className="text-right">
                هل أنت متأكد من حذف درجة "{deleteRankTitle}"؟ هذا الإجراء لا يمكن التراجع عنه.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse gap-2">
              <AlertDialogAction
                onClick={handleDeleteRank}
                className="bg-red-600 hover:bg-red-700"
              >
                حذف
              </AlertDialogAction>
              <AlertDialogCancel>إلغاء</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {can('view-rank-overview') && (
          <>
            {!selectedCategory ? (
              (() => {
                const categoryCount = RANK_CATEGORIES.length;
                const gridCols = categoryCount % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';
                return (
                  <div className={`grid grid-cols-1 md:grid-cols-2 ${gridCols} gap-6`}>
                    {RANK_CATEGORIES.map((category: any) => {
                      const count = category.ranks?.reduce((total: number, rank: Rank) => total + (rank.personnel_count ?? 0), 0) ?? 0;
                      const IconComponent = rankcat1;
                      const isStringIcon = typeof IconComponent === 'string';

                      return (
                        <Card
                          key={category.id}
                          className="group cursor-pointer transition-all duration-300 shadow-lg shadow-blue-500/10 hover:shadow-2xl hover:shadow-blue-500/30 hover:scale-105 border-0 bg-white dark:bg-slate-800 overflow-hidden relative"
                          onClick={() => handleCategoryClick(category.id)}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity duration-300"></div>

                          <CardHeader className="pb-3 pt-5 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                            <div className="flex items-center justify-center">
                              <div className="flex items-center justify-center w-26 h-26 rounded-2xl bg-slate-50 dark:bg-slate-700 shadow-sm border border-slate-100 dark:border-slate-600">
                                {isStringIcon ? (
                                  <img src={IconComponent as string} alt={category.title} className=" h-22" />
                                ) : (
                                  <img src={IconComponent as string} alt={category.title} className="h-16" />
                                )}
                              </div>
                            </div>
                          </CardHeader>

                          <CardContent className="p-6 text-center relative">
                            <h3 className="text-xl mb-4 text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 min-h-[3rem] flex items-center justify-center font-bold">
                              {category.title}
                            </h3>

                            <div className="flex items-center justify-center gap-3 mb-3">
                              <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300 px-4 py-2 text-base">
                                <Users className="w-4 h-4 ml-2" />
                                {count > 0 ? <span>{toArabicNumerals(count)} فرد</span> : <span>لا يوجد</span>}
                              </Badge>
                            </div>

                            {can('view-ledgers') && can('view-ledger-entries') && (
                              <Button
                                type="button"
                                variant="outline"
                                className="w-full rounded-xl border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSecretReportsByCategory(category);
                                }}
                              >
                                <Target className="w-4 h-4 ml-2" />
                                دفتر التقارير السرية
                              </Button>
                            )}

                            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()
            ) : (
              (() => {
                const totalRanks = (currentCategory?.ranks.length ?? 0) + extraSecurityRanks.length;
                const gridCols = totalRanks % 3 === 0 ? 'md:grid-cols-3' : 'md:grid-cols-2';
                return (
                  <div className={`grid grid-cols-1 ${gridCols} gap-8 max-w-6xl mx-auto`}>
                    {currentCategory?.ranks.map((rank: Rank, index: number) => {
                      const count = rank.personnel_count ?? 0;
                      const style = getRankStyle(index);
                      const rankIcon = rank.icon;

                      return (
                        <Card
                          key={rank.id}
                          className={`group cursor-pointer transition-all duration-300 shadow-lg shadow-blue-500/10 hover:shadow-2xl hover:shadow-blue-500/30 hover:scale-105 border-0 bg-white dark:bg-slate-800 overflow-hidden relative`}
                          onClick={() => handleRankClick(String(rank.id))}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity duration-300"></div>

                          <CardHeader className="pb-3 pt-5 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                            <div className="flex items-center justify-center">
                              <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-700 shadow-sm border border-slate-100 dark:border-slate-600">
                                {rankIcon ? (
                                  <img src={rankIcon} alt={rank.title} className="h-16 object-contain" />
                                ) : (
                                  <div className="w-8 h-8 text-slate-400">{style.icon && <style.icon className="w-8 h-8" />}</div>
                                )}
                              </div>
                            </div>
                          </CardHeader>

                          <CardContent className="p-5 text-center relative">
                            {can('manage-ranks') && (
                              <div className="absolute top-2 left-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleEditRank(rank); }}
                                  className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 transition-colors"
                                  title="تعديل الدرجة"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setDeleteRankId(rank.id); setDeleteRankTitle(rank.title); }}
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 transition-colors"
                                  title="حذف الدرجة"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                            <h3 className="text-lg mb-3 text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 min-h-[3rem] flex items-center justify-center">
                              {rank.title}
                            </h3>

                            <div className="flex items-center justify-center gap-3 mb-3">
                              <Badge variant="outline" className={`${style.badge} px-3 py-1`}>
                                <Users className="w-3.5 h-3.5 ml-1.5" />
                                <span className="text-sm">{toArabicNumerals(count)}</span>
                              </Badge>
                            </div>

                            {(rank as any).promotion_interval_years && (
                              <p className="text-xs text-amber-600 dark:text-amber-400 mb-1 font-medium">
                                مدة ترقية مخصصة: {toArabicNumerals((rank as any).promotion_interval_years)} سنوات
                              </p>
                            )}

                            {count > 0 ? (
                              <p className="text-xs text-slate-500 dark:text-slate-400">انقر للعرض التفصيلي</p>
                            ) : (
                              <p className="text-xs text-slate-400 dark:text-slate-500">لا يوجد أفراد</p>
                            )}

                            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                          </CardContent>
                        </Card>
                      );
                    })}

                    {extraSecurityRanks.map((rank, idx) => {
                      const baseLen = currentCategory?.ranks.length ?? 0;
                      const style = getRankStyle(baseLen + idx);
                      const count = 2;
                      const IconComponent = style.icon;

                      return (
                        <Card
                          key={`extra-${rank}`}
                          className={`group cursor-pointer transition-all duration-300 shadow-lg shadow-blue-500/10 hover:shadow-2xl hover:shadow-blue-500/30 hover:scale-105 border-0 bg-white dark:bg-slate-800 overflow-hidden relative`}
                          onClick={() => handleRankClick(rank)}
                          title={rank}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity duration-300"></div>

                          <CardHeader className="pb-3 pt-5 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
                            <div className="flex items-center justify-center">
                              <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-700 shadow-sm border border-slate-100 dark:border-slate-600">
                                <IconComponent className="w-8 h-8 text-slate-400" />
                              </div>
                            </div>
                          </CardHeader>

                          <CardContent className="p-5 text-center relative">
                            <h3 className="text-lg mb-3 text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 min-h-[3rem] flex items-center justify-center">
                              {rank}
                            </h3>

                            <div className="flex items-center justify-center gap-3 mb-3">
                              <Badge variant="outline" className={`${style.badge} px-3 py-1`}>
                                <Users className="w-3.5 h-3.5 ml-1.5" />
                                <span className="text-sm">{toArabicNumerals(count)}</span>
                              </Badge>
                            </div>

                            {count > 0 ? (
                              <p className="text-xs text-slate-500 dark:text-slate-400">انقر للعرض التفصيلي</p>
                            ) : (
                              <p className="text-xs text-slate-400 dark:text-slate-500">لا يوجد أفراد</p>
                            )}

                            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
