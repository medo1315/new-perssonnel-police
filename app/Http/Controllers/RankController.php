<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\RankCategory;
use App\Models\Rank;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class RankController extends Controller
{
    public function index()
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $rankCategories = RankCategory::with(['ranks' => function($query) {
                $query->orderBy('order', 'desc');
            }])
            ->orderBy('order', 'desc')
            ->get()->map(function ($category) use ($defaultDeptId) {
            $category->ranks = $category->ranks->map(function ($rank) use ($defaultDeptId) {
                if ($rank->icon) {
                    $rank->icon = Storage::url($rank->icon);
                }
                
                $pQuery = $rank->personnels()->doesntHaveExternalTransfers();
                if ($defaultDeptId) {
                    $pQuery->where('department_id', $defaultDeptId);
                }
                $rank->personnel_count = $pQuery->count();
                return $rank;
            });
            return $category;
        });
        return Inertia::render('dashboard/ranks/RankOverview', [
            'rankCategories' => $rankCategories
        ]);
    }
    public function rank_store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'required|string',
            'rank_category_id' => 'required|integer|exists:rank_categories,id',
            'icon' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ], [
            'name.required' => 'درجة مطلوب',
            'name.string' => 'درجة يجب أن يكون نصاً',
            'name.max' => 'درجة يجب ألا يتجاوز 255 حرف',
            'color.required' => 'اللون مطلوب',
            'rank_category_id.required' => 'يجب اختيار فئة درجة',
            'rank_category_id.integer' => 'فئة الدرجة يجب أن تكون رقماً',
            'rank_category_id.exists' => 'فئة الدرجة المختارة غير موجودة',
            'icon.file' => 'الأيقونة يجب أن تكون ملف',
            'icon.mimes' => 'الأيقونة يجب أن تكون من نوع: jpeg, png, jpg, gif, svg',
            'icon.max' => 'حجم الأيقونة يجب ألا يتجاوز 2MB',
        ]);

        $iconPath = null;

        // Handle image upload if provided
        if ($request->hasFile('icon') && $request->file('icon')->isValid()) {
            $file = $request->file('icon');
            $iconPath = $file->store('ranks', 'public');
        }

        // Create a rank for the selected category
        Rank::create([
            'title' => $validated['name'],
            'color' => $validated['color'],
            'rank_category_id' => $validated['rank_category_id'],
            'icon' => $iconPath,
        ]);

        return redirect()->route('rank-overview')->with('success', 'تمت إضافة الدرجة بنجاح');
    }
    public function rank_force($id)
    {
        $rank = Rank::findOrFail($id);
        
        return Inertia::render('dashboard/ranks/RankPersonnel', [
            'rank' => $rank,
            'ranks' => Rank::all(),
            'departments' => \App\Models\Department::all(),
            'subdepartments' => \App\Models\SubDepartment::all(),
            'governates' => \App\Models\Governate::all(),
            'personnel_count' => (function() use ($id) {
                $defaultDept = \App\Models\Department::where('default', true)->first();
                $q = \App\Models\Personnel::where('rank_id', $id)->doesntHaveExternalTransfers();
                if ($defaultDept) {
                    $q->where('department_id', $defaultDept->id);
                }
                return $q->count();
            })()
        ]);
    }

    public function update_category(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'promotion_interval_years' => 'nullable|integer|min:1',
        ]);

        $category = RankCategory::findOrFail($id);
        $category->update($validated);

        return redirect()->back()->with('success', 'تم تحديث الفئة بنجاح');
    }

    public function rank_update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'required|string',
            'rank_category_id' => 'required|integer|exists:rank_categories,id',
            'icon' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'promotion_interval_years' => 'nullable|integer|min:1',
        ], [
            'name.required' => 'اسم الدرجة مطلوب',
            'color.required' => 'اللون مطلوب',
            'rank_category_id.required' => 'يجب اختيار فئة درجة',
            'rank_category_id.exists' => 'فئة الدرجة المختارة غير موجودة',
        ]);

        $rank = Rank::findOrFail($id);

        $data = [
            'title' => $validated['name'],
            'color' => $validated['color'],
            'rank_category_id' => $validated['rank_category_id'],
            'promotion_interval_years' => $validated['promotion_interval_years'] ?? null,
        ];

        // Handle image upload if provided
        if ($request->hasFile('icon') && $request->file('icon')->isValid()) {
            // Delete old icon if exists
            if ($rank->icon && Storage::disk('public')->exists($rank->icon)) {
                Storage::disk('public')->delete($rank->icon);
            }
            $data['icon'] = $request->file('icon')->store('ranks', 'public');
        }

        $rank->update($data);

        return redirect()->back()->with('success', 'تم تحديث الدرجة بنجاح');
    }

    public function rank_destroy($id)
    {
        $rank = Rank::findOrFail($id);

        // Prevent deletion if personnel are assigned
        if ($rank->personnels()->count() > 0) {
            return redirect()->back()->with('error', 'لا يمكن حذف هذه الدرجة لأنها تحتوي على أفراد مسجلين');
        }

        // Delete icon if exists
        if ($rank->icon && Storage::disk('public')->exists($rank->icon)) {
            Storage::disk('public')->delete($rank->icon);
        }

        $rank->delete();

        return redirect()->back()->with('success', 'تم حذف الدرجة بنجاح');
    }
}
