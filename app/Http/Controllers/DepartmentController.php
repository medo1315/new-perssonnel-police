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
        $departments = Department::with(['subDepartments' => function($query) {
                $query->select('id', 'name', 'department_id');
            }])
            ->select('id', 'name', 'default')
            ->get();

        return Inertia::render('dashboard/departments/DepartmentOverview', [
            'departments' => $departments,
        ]);    
    }

    public function setDefault($id)
    {
        Department::query()->update(['default' => false]);
        $department = Department::findOrFail($id);
        $department->update(['default' => true]);

        return response()->json(['success' => true, 'message' => 'تم تعيين الجهة الافتراضية بنجاح']);
    }
    public function store_department(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'default' => 'required|boolean',
        ]);
        Department::create([
            'name' => $request->name,
            'default' => $request->default,
        ]);
        return redirect()->route('departments.index')->with('success', 'Department created successfully');
    }

    public function storeSubDepartment(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'department_id' => 'required|exists:departments,id',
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

        $department = Department::findOrFail($id);
        $department->update([
            'name' => $request->name,
            'default' => $request->default,
        ]);

        return redirect()->route('departments.index');
    }

    public function destroy($id)
    {
        $department = Department::findOrFail($id);
        
        // Check if department has personnel
        if ($department->personnel_count > 0) {
            return redirect()->route('departments.index')->withErrors(['error' => 'لا يمكن حذف جهة بها أفراد']);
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
        
        // Check if sub-department has personnel
        if ($subDepartment->personnel_count > 0) {
            return redirect()->route('departments.index')->withErrors(['error' => 'لا يمكن حذف قسم به أفراد']);
        }

        $subDepartment->delete();

        return redirect()->route('departments.index');
    }
    
    public function showDepartment($id)
    {
        $department = Department::with('subDepartments')->findOrFail($id);

        return Inertia::render('dashboard/departments/DepartmentDetail', [
            'department' => $department,
            'ranks' => \App\Models\Rank::all(),
            'departments' => \App\Models\Department::all(),
            'subdepartments' => \App\Models\SubDepartment::all(),
            'governates' => \App\Models\Governate::all(),
            'personnel_count' => \App\Models\Personnel::where('department_id', $id)->count(),
        ]);
    }
    
    public function showSubDepartment($id)
    {
        $subDepartment = SubDepartment::with('department:id,name')
            ->findOrFail($id);

        return Inertia::render('dashboard/departments/SubDepartmentDetail', [
            'subDepartment' => $subDepartment,
            'ranks' => \App\Models\Rank::all(),
            'departments' => \App\Models\Department::all(),
            'subdepartments' => \App\Models\SubDepartment::all(),
            'governates' => \App\Models\Governate::all(),
            'personnel_count' => \App\Models\Personnel::where('sub_department_id', $id)->count(),
            'internalSections' => [], // Keeping this for now if needed later
        ]);
    }

    public function defaultSubDepartments()
    {
        $department = Department::where('default', true)->first();

        if (!$department) {
            return redirect()->route('departments.index')->withErrors(['error' => 'لا توجد جهة افتراضية محددة']);
        }

        $subDepartments = SubDepartment::where('department_id', $department->id)
            ->withCount('personnels')
            ->get();

        return Inertia::render('dashboard/departments/DefaultSubDepartments', [
            'department' => $department,
            'subDepartments' => $subDepartments,
        ]);
    }
}
