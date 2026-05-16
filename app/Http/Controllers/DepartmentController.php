<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Department;
use App\Models\SubDepartment;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        $departments = Department::withCount(['personnels' => function($q) {
                $q->doesntHaveExternalTransfers();
            }])
            ->with(['subDepartments' => function($query) {
                $query->withCount(['personnels' => function($q) {
                    $q->doesntHaveExternalTransfers();
                }]);
            }])
            ->orderByDesc('default')
            ->get();

        foreach ($departments as $dept) {
            $allSubDepts = $dept->subDepartments;
            
            foreach ($allSubDepts as $sub) {
                // Recursively get all descendant IDs for THIS sub-department
                $recursiveIds = $sub->getAllDescendantIds();
                
                // Sum the personnel counts of all descendant sub-departments (including self)
                $sub->total_personnel_count = $allSubDepts->whereIn('id', $recursiveIds)->sum('personnels_count');
            }
        }

        return Inertia::render('dashboard/departments/DepartmentOverview', [
            'departments' => $departments,
        ]);    
    }

    public function setDefault($id)
    {
        Department::query()->update(['default' => false]);
        $department = Department::findOrFail($id);
        $department->update(['default' => true]);

        return redirect()->back()->with('success', 'تم تعيين الجهة الافتراضية بنجاح');
    }
    public function store_department(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'default' => 'required|boolean',
        ]);

        if ($request->default && Department::where('default', true)->exists()) {
            return redirect()->back()->withErrors(['default' => 'يوجد بالفعل جهة افتراضية. يرجى إزالة الافتراضي من الجهة الأخرى أولاً أو استخدام زر "تعيين كافتراضي"']);
        }

        $data = [
            'name' => $request->name,
            'default' => $request->default,
        ];

        Department::create($data);
        return redirect()->route('departments.index')->with('success', 'تم إضافة الجهة بنجاح');
    }

    public function storeSubDepartment(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'department_id' => 'required|exists:departments,id',
            'parent_id' => 'nullable|exists:sub_departments,id',
        ]);

        SubDepartment::create($data);

        return redirect()->route('departments.index')->with('success', 'Sub department created successfully');
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'default' => 'required|boolean',
        ]);

        if ($request->default && Department::where('default', true)->where('id', '!=', $id)->exists()) {
            return redirect()->back()->withErrors(['default' => 'يوجد بالفعل جهة افتراضية أخرى.']);
        }

        $department = Department::findOrFail($id);
        
        $data = [
            'name' => $request->name,
            'default' => $request->default,
        ];

        $department->update($data);

        return redirect()->route('departments.index')->with('success', 'تم تعديل الجهة بنجاح');
    }

    public function destroy($id)
    {
        $department = Department::findOrFail($id);
        
        $defaultDept = Department::where('default', true)->where('id', '!=', $id)->first();
        if (!$defaultDept) {
            $defaultDept = Department::where('id', '!=', $id)->first();
        }

        if ($defaultDept) {
            // Move personnel to the alternative department
            \App\Models\Personnel::where('department_id', $id)->update([
                'department_id' => $defaultDept->id,
                'sub_department_id' => null // Clear sub-department since they moved departments
            ]);
        } 
        
        // Delete personnel associated with this department if no other department exists
        if (!$defaultDept) {
            \App\Models\Personnel::where('department_id', $id)->delete();
        }

        // Delete sub-departments first
        $department->subDepartments()->delete();
        $department->delete();

        return redirect()->route('departments.index');
    }

    public function updateSubDepartment(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $subDepartment = SubDepartment::findOrFail($id);
        $subDepartment->update(['name' => $request->name]);

        return redirect()->route('departments.index');
    }

    public function destroySubDepartment($id)
    {
        $subDepartment = SubDepartment::findOrFail($id);
        
        // Unassign personnel from this sub-department (they stay in the parent department)
        \App\Models\Personnel::where('sub_department_id', $id)->update([
            'sub_department_id' => null
        ]);

        $subDepartment->delete();

        return redirect()->route('departments.index');
    }
    
    public function showDepartment($id)
    {
        $department = Department::with('subDepartments')->findOrFail($id);

        return Inertia::render('dashboard/departments/DepartmentDetail', [
            'department' => $department,
            'ranks' => \App\Models\Rank::all(),
            'departments' => \App\Models\Department::orderByDesc('default')->get(),
            'subdepartments' => \App\Models\SubDepartment::with('parent')->get(),
            'governates' => \App\Models\Governate::all(),
            'personnel_count' => \App\Models\Personnel::where('department_id', $id)->doesntHaveExternalTransfers()->count(),
        ]);
    }
    
    public function showSubDepartment($id)
    {
        $subDepartment = SubDepartment::with('department:id,name')
            ->findOrFail($id);
            
        $children = SubDepartment::where('parent_id', $id)->get()->map(function($child) {
            return [
                'id' => $child->id,
                'name' => $child->name,
                'count' => \App\Models\Personnel::whereIn('sub_department_id', $child->getAllDescendantIds())
                    ->doesntHaveExternalTransfers()
                    ->wherePresent()
                    ->count(),
            ];
        });

        $totalPersonnelCount = \App\Models\Personnel::whereIn('sub_department_id', SubDepartment::getRecursiveIds($id))
            ->doesntHaveExternalTransfers()
            ->wherePresent()
            ->count();

        return Inertia::render('dashboard/departments/SubDepartmentDetail', [
            'subDepartment' => $subDepartment,
            'ranks' => \App\Models\Rank::all(),
            'departments' => \App\Models\Department::orderByDesc('default')->get(),
            'subdepartments' => \App\Models\SubDepartment::with('parent')->get(),
            'governates' => \App\Models\Governate::all(),
            'personnel_count' => $totalPersonnelCount,
            'internalSections' => $children,
        ]);
    }

    public function defaultSubDepartments()
    {
        $department = Department::where('default', true)->first();

        if (!$department) {
            return redirect()->route('departments.index')->withErrors(['error' => 'لا توجد جهة افتراضية محددة']);
        }

        $allSubDepts = SubDepartment::where('department_id', $department->id)
            ->withCount(['personnels' => function($q) {
                $q->doesntHaveExternalTransfers();
            }])
            ->get();

        $subDepartments = $allSubDepts->whereNull('parent_id')->map(function ($sub) use ($allSubDepts) {
            $recursiveIds = $sub->getAllDescendantIds();
            $totalCount = $allSubDepts->whereIn('id', $recursiveIds)->sum('personnels_count');
            return [
                'id' => $sub->id,
                'name' => $sub->name,
                'personnels_count' => $totalCount,
            ];
        })->values();

        return Inertia::render('dashboard/departments/DefaultSubDepartments', [
            'department' => $department,
            'subDepartments' => $subDepartments,
        ]);
    }
    public function defaultSubDepartmentsList()
    {
        $department = Department::where('default', true)->first();

        if (!$department) {
            return response()->json([]);
        }

        $subDepartments = SubDepartment::where('department_id', $department->id)
            ->select('id', 'name')
            ->get();

        return response()->json($subDepartments);
    }

    public function allSubDepartmentsList()
    {
        $subDepartments = SubDepartment::with('parent')->orderBy('name')->get();

        return response()->json($subDepartments);
    }
}
