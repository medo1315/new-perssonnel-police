import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PageGradientHeader } from '@/components/PageGradientHeader';
import { Building2, Users, CheckCircle2, ChevronDown, ChevronUp, Edit, Trash2, Star } from 'lucide-react';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { router, useForm, usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { toast } from 'sonner';
import { Department, SubDepartment, SharedData } from '@/types';
import { ReactSelect as Select } from '@/components/ui/react-select-wrapper';
import { toArabicNumerals } from '@/lib/utils';

import { usePermissions } from '@/hooks/usePermissions';



export default function DepartmentOverview() {
  const { can } = usePermissions();
  const { departments = [] } = usePage<SharedData>().props;
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openAddSubDialog, setOpenAddSubDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedSubDepartment, setSelectedSubDepartment] = useState<SubDepartment | null>(null);
  const [openSubEditDialog, setOpenSubEditDialog] = useState(false);
  const [openSubDeleteDialog, setOpenSubDeleteDialog] = useState(false);
  const [expandedDepartments, setExpandedDepartments] = useState<number[]>([]);

  // Sync expanded departments with URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const expanded = params.get('expanded');
    if (expanded) {
      setExpandedDepartments(expanded.split(',').map(Number));
    }
  }, []);

  const updateUrl = (ids: number[]) => {
    const urlParams = ids.length > 0 ? { expanded: ids.join(',') } : {};
    router.get(route('departments.index'), urlParams, {
      preserveScroll: true,
      preserveState: true,
      replace: true
    });
  };

  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    default: false,
  });

  const {
    data: subData,
    setData: setSubData,
    post: postSub,
    processing: subProcessing,
    errors: subErrors,
    reset: resetSub,
  } = useForm({
    name: '',
    department_id: '',
    parent_id: '',
  });

  // Memoized options for the select component
  const departmentOptions = useMemo(() =>
    departments.map((dep: Department) => ({
      value: String(dep.id),
      label: dep.name,
    })), [departments]);

  // Handle errors from backend
  const page = usePage<any>();
  useEffect(() => {
    if (page.props.errors?.error) {
      toast.error(page.props.errors.error, {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    }
  }, [page.props.errors]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('store-department'), {
      onSuccess: () => {
        toast.success('تم إضافة الجهة الرئيسية بنجاح');
        reset();
        setOpenAddDialog(false);
      },
      onError: () => {
        toast.error('تعذر إضافة الجهة الرئيسية، يرجى التحقق من الحقول');
      },
    });
  };

  const handleSubmitSub = (e: React.FormEvent) => {
    e.preventDefault();
    postSub(route('store-sub-department'), {
      onSuccess: () => {
        toast.success('تم إضافة الجهة الفرعية بنجاح');
        resetSub();
        setOpenAddSubDialog(false);
        setSelectedParentSubDepartment(null);
      },
      onError: () => {
        toast.error('تعذر إضافة الجهة الفرعية، يرجى التحقق من الحقول');
      },
    });
  };

  const [selectedParentSubDepartment, setSelectedParentSubDepartment] = useState<SubDepartment | null>(null);

  const handleAddChild = (sub: SubDepartment) => {
    setSubData({
      name: '',
      department_id: String(sub.department_id),
      parent_id: String(sub.id),
    });
    setSelectedParentSubDepartment(sub);
    setOpenAddSubDialog(true);
  };
  
  const [expandedSubDepartments, setExpandedSubDepartments] = useState<number[]>([]);
  const toggleSubDepartment = (subId: number) => {
    setExpandedSubDepartments(prev => 
      prev.includes(subId) ? prev.filter(id => id !== subId) : [...prev, subId]
    );
  };

  const {
    data: editData,
    setData: setEditData,
    post: postEdit,
    processing: editProcessing,
    errors: editErrors,
    reset: resetEdit,
  } = useForm({
    name: '',
    default: false,
    _method: 'PUT', // For multipart form with PUT
  });

  const {
    data: deleteData,
    post: postDelete,
    processing: deleteProcessing,
    reset: resetDelete,
  } = useForm({});

  const {
    data: subEditData,
    setData: setSubEditData,
    post: postSubEdit,
    processing: subEditProcessing,
    errors: subEditErrors,
    reset: resetSubEdit,
  } = useForm({
    name: '',
  });

  const {
    data: subDeleteData,
    post: postSubDelete,
    processing: subDeleteProcessing,
    reset: resetSubDelete,
  } = useForm({});

  const handleSubEdit = (subDepartment: SubDepartment) => {
    setSelectedSubDepartment(subDepartment);
    setSubEditData({
      name: subDepartment.name,
    });
    setOpenSubEditDialog(true);
  };

  const handleSubDelete = (subDepartment: SubDepartment) => {
    setSelectedSubDepartment(subDepartment);
    setOpenSubDeleteDialog(true);
  };

  const handleSubmitSubEdit = (e: React.FormEvent) => {
    e.preventDefault();
    router.put(route('update-sub-department', selectedSubDepartment?.id), subEditData, {
      onSuccess: () => {
        // Show success toast
        toast.success('تم تعديل الجهة الفرعي بنجاح', {
          style: {
            background: '#3b82f6',
            color: 'white',
          },
        });
        resetSubEdit();
        setOpenSubEditDialog(false);
        setSelectedSubDepartment(null);
      },
      onError: () => {
        toast.error('تعذر تعديل الجهة الفرعي، يرجى التحقق من الحقول');
      },
    });
  };

  const handleSubmitSubDelete = () => {
    router.delete(route('delete-sub-department', selectedSubDepartment?.id), {
      onSuccess: () => {
        // Show success toast
        toast.success('تم حذف الجهة الفرعي بنجاح', {
          style: {
            background: '#10b981',
            color: 'white',
          },
        });
        resetSubDelete();
        setOpenSubDeleteDialog(false);
        setSelectedSubDepartment(null);
      },
      onError: () => {
        toast.error('تعذر حذف الجهة الفرعي');
      },
    });
  };

  const handleSubEditDialogChange = (open: boolean) => {
    if (!open) {
      resetSubEdit();
      setSelectedSubDepartment(null);
    }
    setOpenSubEditDialog(open);
  };

  const handleSubDeleteDialogChange = (open: boolean) => {
    if (!open) {
      resetSubDelete();
      setSelectedSubDepartment(null);
    }
    setOpenSubDeleteDialog(open);
  };

  const handleEdit = (department: Department) => {
    setSelectedDepartment(department);
    setEditData({
      name: department.name,
      default: department.default || false,
      _method: 'PUT',
    });
    setOpenEditDialog(true);
  };



  const handleDelete = (department: Department) => {
    setSelectedDepartment(department);
    setOpenDeleteDialog(true);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    postEdit(route('update-department', selectedDepartment?.id), {
      onSuccess: () => {
        // Show success toast
        toast.success('تم تعديل الجهة بنجاح', {
          style: {
            background: '#3b82f6',
            color: 'white',
          },
        });
        resetEdit();
        setOpenEditDialog(false);
        setSelectedDepartment(null);
      },
      onError: () => {
        toast.error('تعذر تعديل الجهة، يرجى التحقق من الحقول');
      },
    });
  };

  const handleSubmitDelete = () => {
    router.delete(route('delete-department', selectedDepartment?.id), {
      onSuccess: () => {
        // Show success toast
        toast.success('تم حذف الجهة بنجاح', {
          style: {
            background: '#10b981',
            color: 'white',
          },
        });
        resetDelete();
        setOpenDeleteDialog(false);
        setSelectedDepartment(null);
      },
      onError: () => {
        toast.error('تعذر حذف الجهة');
      },
    });
  };

  const handleDialogChange = (open: boolean) => {
    if (!open) reset();
    setOpenAddDialog(open);
  };

  const handleSubDialogChange = (open: boolean) => {
    if (!open) {
      resetSub();
      setSelectedParentSubDepartment(null);
    }
    setOpenAddSubDialog(open);
  };

  const handleEditDialogChange = (open: boolean) => {
    if (!open) {
      resetEdit();
      setSelectedDepartment(null);
    }
    setOpenEditDialog(open);
  };

  const handleDeleteDialogChange = (open: boolean) => {
    if (!open) {
      resetDelete();
      setSelectedDepartment(null);
    }
    setOpenDeleteDialog(open);
  };

  const toggleEditMode = () => {
    setEditMode(!editMode);
  };

  const toggleDepartment = (departmentId: number) => {
    setExpandedDepartments(prev => {
      const next = prev.includes(departmentId)
        ? prev.filter(id => id !== departmentId)
        : [...prev, departmentId];
      updateUrl(next);
      return next;
    });
  };

  const handleSetDefault = (departmentId: number) => {
    router.post(route('departments.set-default', { id: departmentId }), {}, {
      onSuccess: () => {
        toast.success('تم تعيين الجهة الأساسية بنجاح');
      },
      onError: () => {
        toast.error('حدث خطأ أثناء تعيين الجهة الأساسية');
      },
    });
  };

  const totalSubDepartments = departments.reduce(
    (acc: number, department: Department) => acc + (department.sub_departments?.length ?? 0),
    0
  );

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto" dir="rtl">


        {!can('view-department-overview') ? (
          <div className="flex h-[40vh] items-center justify-center bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="text-center space-y-4">
              <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full inline-block">
                <Building2 className="w-12 h-12 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">عفواً، ليس لديك صلاحية لعرض الجهات</h2>
              <p className="text-slate-600 dark:text-slate-400">الرجاء التواصل مع مسؤول النظام لطلب الصلاحيات اللازمة.</p>
            </div>
          </div>
        ) : (
          <>
            <PageGradientHeader 
                title="إدارة الجهات والأقسام" 
                description="واجهة تفصيلية لعرض وإدارة الهيكل التنظيمي، الجهات الرئيسية والأقسام الفرعية."
                pageInfo={{
                    title: 'إدارة الهيكل التنظيمي',
                    description: 'هذه الصفحة توفر نظرة شاملة على جميع الجهات الرئيسية والأقسام الفرعية المسجلة في النظام مع أعداد الأفراد التابعين لها.',
                    sections: [
                        {
                            title: 'عرض وتصفح الجهات',
                            items: [
                                'الأيقونات الزرقاء: تمثل الجهات الرئيسية، بجوارها عدد الأفراد وعدد الأقسام الفرعية.',
                                'أيقونة التوسعة: اضغط على السهم لعرض الأقسام الفرعية المندرجة تحت الجهة.',
                                'الانتقال السريع: الضغط على اسم الجهة أو القسم ينقلك لصفحة تفاصيلها وقائمة أفرادها.'
                            ]
                        },
                        {
                            title: 'العمليات المتاحة',
                            items: [
                                'زر "تعديل الأقسام": يفعل وضع التعديل (أيقونات الحذف، التعديل، والإضافة).',
                                'الجهة الأساسية (نجمة): تحديد جهة واحدة كجهة افتراضية لسهولة التوجيهات اللاحقة في النظام.',
                                'إضافة الفروع: عند التوسعة، يمكنك إضافة قسم فرعي داخل القسم الفرعي نفسه لخلق هيكل متفرع.'
                            ]
                        }
                    ],
                    tips: [
                        'الجهة الأساسية تتميز بعلامة (أساسي) باللون الأخضر بجوار اسمها.',
                        'عند حذف جهة أو قسم، قد يتطلب النظام إعادة توجيه أفرادها لجهة أخرى أو تفريغ جهتهم إذا لم تتوفر بدائل.'
                    ]
                }}
            />
            <Card className="mb-8 border-blue-200 dark:border-blue-800 mt-6">
              <CardContent className="p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <>
                    <Dialog open={openAddDialog} onOpenChange={handleDialogChange}>
                      <DialogTrigger asChild>
                        <Button className="bg-green-600 hover:bg-green-700 gap-2">
                          <Plus className="w-4 h-4" />
                          إضافة جهة رئيسية
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
                        <form onSubmit={handleSubmit}>
                          <DialogHeader className="text-right">
                            <DialogTitle className="mr-4 text-right text-xl">إضافة جهة رئيسية</DialogTitle>
                            <DialogDescription className="mr-4 text-right">
                              قم بإدخال اسم الجهة وحدد إن كانت الجهة الأساسية.
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="name" className="text-right block">
                                اسم الجهة الرئيسية <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="name"
                                name="name"
                                value={data.name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('name', e.target.value)}
                                placeholder="أدخل اسم الجهة"
                                className="text-right"
                                required
                              />
                              {errors.name && <p className="text-sm text-red-600 text-right">{errors.name}</p>}
                            </div>

                            <div className="space-y-2 flex flex-col items-end">
                              <div className="flex gap-4 items-center justify-end">
                                <Checkbox
                                  id="default"
                                  checked={data.default}
                                  onCheckedChange={(checked: boolean) => setData('default', !!checked)}
                                // Optional: Disable if there's already a default
                                // disabled={departments.some(d => d.default)}
                                />
                                <Label htmlFor="default" className="text-right block">
                                  تعيين كأساسي
                                </Label>
                              </div>
                              {departments.some(d => d.default) && (
                                <p className="text-xs text-amber-600 text-right mt-1">
                                  ملاحظة: يوجد بالفعل جهة أساسية. لن يتم قبول تعيين جهة أساسية أخرى هنا.
                                </p>
                              )}
                              {errors.default && <p className="text-sm text-red-600 text-right">{errors.default}</p>}
                            </div>


                          </div>

                          <DialogFooter className="gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => handleDialogChange(false)}
                              disabled={processing}
                            >
                              إلغاء
                            </Button>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={processing}>
                              حفظ
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={openAddSubDialog} onOpenChange={handleSubDialogChange}>
                      <DialogTrigger asChild>
                        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                          <Plus className="w-4 h-4" />
                          إضافة قسم فرعي
                        </Button>
                      </DialogTrigger>
                      <DialogContent
                        className="max-w-2xl max-h-[90vh] overflow-y-auto"
                        dir="rtl"
                      >
                        <form onSubmit={handleSubmitSub}>
                          <DialogHeader className="text-right">
                            <DialogTitle className="mr-4 text-right text-xl">
                            {selectedParentSubDepartment 
                                ? `إضافة قسم فرعي لـ (${toArabicNumerals(selectedParentSubDepartment.name)})` 
                                : 'إضافة قسم فرعي'}
                            </DialogTitle>
                            <DialogDescription className="mr-4 text-right">
                              أدخل اسم الجهة الفرعية واختر الجهة الرئيسية التابعة له.
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="sub-name" className="text-right block">
                                اسم الجهة الفرعية <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="sub-name"
                                name="name"
                                value={subData.name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubData('name', e.target.value)}
                                placeholder="أدخل اسم الجهة الفرعية"
                                className="text-right"
                                required
                              />
                              {subErrors.name && <p className="text-sm text-red-600 text-right">{subErrors.name}</p>}
                            </div>

                            {!selectedParentSubDepartment && (
                              <div className="space-y-2">
                                <Label htmlFor="department_id" className="text-right block">
                                  الجهة الرئيسية <span className="text-red-500">*</span>
                                </Label>
                                <select
                                  id="department_id"
                                  name="department_id"
                                  value={subData.department_id}
                                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSubData('department_id', e.target.value)}
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-right"
                                  required
                                >
                                  <option value="">اختر الجهة الرئيسية...</option>
                                  {departments.map((dept: Department) => (
                                    <option key={dept.id} value={dept.id}>
                                      {dept.name}
                                    </option>
                                  ))}
                                </select>
                                {subErrors.department_id && <p className="text-sm text-red-600 text-right">{subErrors.department_id}</p>}
                              </div>
                            )}

                            {selectedParentSubDepartment && (
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-800 dark:text-blue-200 text-sm">
                                    سيتم إضافة هذا القسم تحت: <strong>{toArabicNumerals(selectedParentSubDepartment.name)}</strong>
                                </div>
                            )}
                          </div>

                          <DialogFooter className="gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => handleSubDialogChange(false)}
                              disabled={subProcessing}
                            >
                              إلغاء
                            </Button>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={subProcessing}>
                              حفظ
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </>

                  <Button
                    className={`gap-2 ${editMode ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'}`}
                    onClick={toggleEditMode}
                  >
                    <Edit className="w-4 h-4" />
                    {editMode ? 'إلغاء التعديل' : 'تعديل الأقسام'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {departments.map((department: Department) => {
                const isExpanded = expandedDepartments.includes(department.id);
                const hasSubDepartments = (department.sub_departments?.length ?? 0) > 0;

                return (
                  <Card
                    key={department.id}

                    className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md hover:shadow-lg transition-all duration-300 rounded-xl overflow-hidden"
                  >
                    <CardContent className="p-0">
                      {/* Header Section - Always Visible */}
                      <div
                        className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        {/* Right Side: Icon + Name - Clickable to navigate */}
                        {/* Right Side: Icon + Name */}
                        <div className="flex items-center gap-4 flex-1">

                          {/* Department Icon - Toggles Collapse */}
                          <div
                            className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500 dark:bg-blue-600 text-white cursor-pointer hover:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              if (hasSubDepartments) {
                                toggleDepartment(department.id);
                              }
                            }}
                          >
                            <Building2 className="w-6 h-6" />
                          </div>

                          {/* Department Name - Navigates to Details */}
                          <div
                            className="text-right cursor-pointer"
                            onClick={() => {
                              // Add current department to expanded list before navigating
                              const newExpanded = expandedDepartments.includes(department.id)
                                ? expandedDepartments
                                : [...expandedDepartments, department.id];
                              router.visit(route('department.show', { id: department.id, from_expanded: newExpanded.join(',') }));
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <h3
                                className="text-xl font-bold text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                              >
                                {department.name}
                              </h3>
                              {!!department.default && (
                                <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full text-xs font-semibold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>أساسي</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons - Only show in edit mode */}
                        {editMode && (
                          <div className="flex items-center gap-2.5 ml-6 pl-6 border-l border-slate-200 dark:border-slate-700">
                            {!department.default && (
                              <Button
                                size="sm"
                                onClick={(e: React.MouseEvent) => {
                                  e.stopPropagation();
                                  handleSetDefault(department.id);
                                }}
                                className="h-9 px-4 bg-gradient-to-l from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30 rounded-lg gap-2 transition-all duration-200 hover:scale-[1.02]"
                              >
                                <Star className="w-4 h-4" />
                                <span className="text-sm font-semibold">تعيين كأساسي</span>
                              </Button>
                            )}
                            <Button
                              size="sm"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                handleEdit(department);
                              }}
                              className="h-9 w-9 p-0 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 dark:hover:text-white dark:hover:border-blue-600 shadow-sm hover:shadow-md hover:shadow-blue-500/20 rounded-lg transition-all duration-200 hover:scale-105"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                handleDelete(department);
                              }}
                              className="h-9 w-9 p-0 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-600 hover:text-white hover:border-red-600 dark:hover:bg-red-600 dark:hover:text-white dark:hover:border-red-600 shadow-sm hover:shadow-md hover:shadow-red-500/20 rounded-lg transition-all duration-200 hover:scale-105"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}

                        {/* Left Side: Counts + Collapse Icon */}
                        <div className="flex items-center gap-6">
                          {/* Counts Info */}
                          <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                            {(department.personnel_count ?? 0) > 0 && (
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{toArabicNumerals(department.personnel_count)}</span>
                                <span>فرد</span>
                              </div>
                            )}
                            {hasSubDepartments && (
                              <>
                                <span className="text-slate-300 dark:text-slate-600">•</span>
                                <div className="flex items-center gap-1">
                                  <span className="font-mono font-semibold">{toArabicNumerals(department.sub_departments?.length)}</span>
                                  <span>قسم فرعي</span>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Collapse/Expand Icon - Only if has sub-departments */}
                          {hasSubDepartments && (
                            <div
                              className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                toggleDepartment(department.id);
                              }}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Collapsible Sub Departments Section */}
                      {hasSubDepartments && isExpanded && (
                        <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 p-6">
                          <div className="mb-4 flex items-center justify-start gap-2">
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                              الأقسام الفرعية:
                            </p>
                            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-mono font-bold">
                              {toArabicNumerals(department.sub_departments?.length)}
                            </span>

                          </div>
                          <div className="pl-2 -ml-2">
                            {(() => {
                              const subCount = department.sub_departments?.length ?? 0;
                              const gridCols = 'lg:grid-cols-4';
                              return (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-1">
                                  {department.sub_departments!
                                    .filter(s => !s.parent_id) // Only top-level sub-departments
                                    .sort((a, b) => (b.personnel_count || 0) - (a.personnel_count || 0))
                                    .map((sub: SubDepartment) => {
                                      const children = department.sub_departments!.filter(s => s.parent_id === sub.id);
                                      const isSubExpanded = expandedSubDepartments.includes(sub.id);
                                      
                                      return (
                                        <div key={sub.id} className="space-y-2">
                                          <div
                                            className={`group flex items-center justify-between gap-3 p-4 bg-white dark:bg-slate-800 rounded-lg border ${isSubExpanded ? 'border-blue-500' : 'border-slate-200 dark:border-slate-600'} hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all duration-200 cursor-pointer`}
                                            onClick={() => router.visit(route('sub-department.show', { id: sub.id }))}
                                          >
                                            {/* Right Side: Name */}
                                            <div className="flex-1 text-right flex items-center gap-2">
                                              {children.length > 0 && (
                                                <div 
                                                  className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-1 rounded-md transition-colors"
                                                  onClick={(e: React.MouseEvent) => {
                                                    e.stopPropagation();
                                                    toggleSubDepartment(sub.id);
                                                  }}
                                                >
                                                  {isSubExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                </div>
                                              )}
                                              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                {toArabicNumerals(sub.name)}
                                              </p>
                                            </div>

                                            {/* Action Buttons - Only show in edit mode */}
                                            {editMode && (
                                              <div className="flex items-center gap-1">
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={(e: React.MouseEvent) => {
                                                    e.stopPropagation();
                                                    handleAddChild(sub);
                                                  }}
                                                  className="h-7 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 gap-1 text-[10px]"
                                                >
                                                  <Plus className="w-3 h-3" />
                                                  إضافة فرع
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={(e: React.MouseEvent) => {
                                                    e.stopPropagation();
                                                    handleSubEdit(sub);
                                                  }}
                                                  className="h-7 w-7 p-0 text-blue-600 hover:text-blue-700"
                                                >
                                                  <Edit className="w-3 h-3" />
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={(e: React.MouseEvent) => {
                                                    e.stopPropagation();
                                                    handleSubDelete(sub);
                                                  }}
                                                  className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </Button>
                                              </div>
                                            )}

                                            {/* Left Side: Count */}
                                            <div className="flex items-center gap-2">
                                              <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-mono font-bold min-w-[2.5rem] text-center border border-blue-100 dark:border-blue-800">
                                                {toArabicNumerals(sub.total_personnel_count ?? 0)}
                                              </div>
                                            </div>
                                          </div>
                                          
                                          {/* Children Render */}
                                          {isSubExpanded && children.length > 0 && (
                                            <div className="mr-6 border-r-2 border-blue-100 dark:border-blue-900 pr-4 space-y-2 py-2">
                                              {children.map(child => (
                                                <div
                                                  key={child.id}
                                                  className="group flex items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 transition-all cursor-pointer"
                                                  onClick={() => router.visit(route('sub-department.show', { id: child.id }))}
                                                >
                                                  <div className="flex-1 text-right">
                                                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 group-hover:text-blue-600 transition-colors">
                                                      {toArabicNumerals(child.name)}
                                                    </p>
                                                  </div>
                                                  
                                                  {editMode && (
                                                    <div className="flex items-center gap-1">
                                                      <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e: React.MouseEvent) => {
                                                          e.stopPropagation();
                                                          handleSubEdit(child);
                                                        }}
                                                        className="h-6 w-6 p-0 text-blue-600"
                                                      >
                                                        <Edit className="w-3 h-3" />
                                                      </Button>
                                                      <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e: React.MouseEvent) => {
                                                          e.stopPropagation();
                                                          handleSubDelete(child);
                                                        }}
                                                        className="h-6 w-6 p-0 text-red-600"
                                                      >
                                                        <Trash2 className="w-3 h-3" />
                                                      </Button>
                                                    </div>
                                                  )}
                                                  
                                                  <div className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                                    {toArabicNumerals(child.personnel_count ?? 0)}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      )}

                      {/* No Sub Departments Message */}
                      {!hasSubDepartments && (
                        <div className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 p-4">
                          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
                            لا توجد أقسام فرعية
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              {departments.length === 0 && (
                <Card className="border-dashed border-2 border-slate-200 dark:border-slate-700">
                  <CardContent className="p-10 text-center text-slate-500 dark:text-slate-400">
                    لا توجد جهات مضافة بعد، استخدم زر "إضافة جهة رئيسية".
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}

        {/* Sub Department Edit Dialog */}
        <Dialog open={openSubEditDialog} onOpenChange={handleSubEditDialogChange}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <form onSubmit={handleSubmitSubEdit}>
              <DialogHeader className="text-right">
                <DialogTitle className="mr-4 text-right text-xl">تعديل الجهة الفرعي</DialogTitle>
                <DialogDescription className="mr-4 text-right">
                  قم بتعديل اسم الجهة الفرعي.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="sub-edit-name" className="text-right block">
                    اسم الجهة الفرعي <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="sub-edit-name"
                    name="name"
                    value={subEditData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubEditData('name', e.target.value)}
                    placeholder="أدخل اسم الجهة الفرعي"
                    className="text-right"
                    required
                  />
                  {subEditErrors.name && <p className="text-sm text-red-600 text-right">{subEditErrors.name}</p>}
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSubEditDialogChange(false)}
                  disabled={subEditProcessing}
                >
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={subEditProcessing}>
                  حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Sub Department Delete Dialog */}
        <Dialog open={openSubDeleteDialog} onOpenChange={handleSubDeleteDialogChange}>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader className="text-right">
              <DialogTitle className="mr-4 text-right text-xl">تأكيد الحذف</DialogTitle>
              <DialogDescription className="mr-4 text-right">
                هل أنت متأكد من حذف قسم "{toArabicNumerals(selectedSubDepartment?.name || '')}"؟
                <br />
                <span className="text-red-600 font-semibold">هذا الإجراء لا يمكن التراجع عنه.</span>
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubDeleteDialogChange(false)}
                disabled={subDeleteProcessing}
              >
                إلغاء
              </Button>
              <Button
                type="button"
                className="bg-red-600 hover:bg-red-700"
                onClick={handleSubmitSubDelete}
                disabled={subDeleteProcessing}
              >
                {subDeleteProcessing ? 'جاري الحذف...' : 'حذف'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Department Dialog */}
        <Dialog open={openEditDialog} onOpenChange={handleEditDialogChange}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <form onSubmit={handleSubmitEdit}>
              <DialogHeader className="text-right">
                <DialogTitle className="mr-4 text-right text-xl">تعديل الجهة الرئيسية</DialogTitle>
                <DialogDescription className="mr-4 text-right">
                  قم بتعديل بيانات الجهة وإعدادات الطباعة الخاصة بها.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name" className="text-right block">
                    اسم الجهة الرئيسية <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={editData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditData('name', e.target.value)}
                    placeholder="أدخل اسم الجهة"
                    className="text-right"
                    required
                  />
                  {editErrors.name && <p className="text-sm text-red-600 text-right">{editErrors.name}</p>}
                </div>

                <div className="space-y-2 flex flex-col items-end">
                  <div className="flex gap-4 items-center justify-end">
                    <Checkbox
                      id="edit-default"
                      checked={editData.default}
                      onCheckedChange={(checked: boolean) => setEditData('default', !!checked)}
                    />
                    <Label htmlFor="edit-default" className="text-right block">
                      تعيين كأساسي
                    </Label>
                  </div>
                  {departments.some(d => d.default && d.id !== selectedDepartment?.id) && (
                    <p className="text-xs text-amber-600 text-right mt-1">
                      ملاحظة: يوجد بالفعل جهة أساسية أخرى. لن يتم قبول تعيين جهة أساسية أخرى هنا.
                    </p>
                  )}
                  {editErrors.default && <p className="text-sm text-red-600 text-right">{editErrors.default}</p>}
                </div>


              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleEditDialogChange(false)}
                  disabled={editProcessing}
                >
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={editProcessing}>
                  حفظ التعديلات
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Department Dialog */}
        <Dialog open={openDeleteDialog} onOpenChange={handleDeleteDialogChange}>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader className="text-right">
              <DialogTitle className="mr-4 text-right text-xl">تأكيد الحذف</DialogTitle>
              <DialogDescription className="mr-4 text-right">
                هل أنت متأكد من حذف جهة "{toArabicNumerals(selectedDepartment?.name || '')}"؟
                <br />
                <span className="text-red-600 font-semibold">هذا الإجراء لا يمكن التراجع عنه.</span>
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDeleteDialogChange(false)}
                disabled={deleteProcessing}
              >
                إلغاء
              </Button>
              <Button
                type="button"
                className="bg-red-600 hover:bg-red-700"
                onClick={handleSubmitDelete}
                disabled={deleteProcessing}
              >
                {deleteProcessing ? 'جاري الحذف...' : 'حذف'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
