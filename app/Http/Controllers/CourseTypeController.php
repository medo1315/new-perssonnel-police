<?php

namespace App\Http\Controllers;

use App\Models\CourseType;
use Illuminate\Http\Request;

class CourseTypeController extends Controller
{
    public function index()
    {
        return response()->json(CourseType::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:course_types,name',
            'code' => 'nullable|string|unique:course_types,code'
        ]);

        $courseType = CourseType::create($validated);

        return response()->json($courseType);
    }

    public function update(Request $request, CourseType $courseType)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:course_types,name,' . $courseType->id,
            'code' => 'nullable|string|unique:course_types,code,' . $courseType->id
        ]);

        $courseType->update($validated);

        return response()->json($courseType);
    }

    public function destroy(CourseType $courseType)
    {
        // Check if any teams exist with this type
        // Teams.type usually stores the code or name
        $hasTeams = \App\Models\Team::where('type', $courseType->code)
            ->orWhere('type', $courseType->name)
            ->exists();

        if ($hasTeams) {
            return response()->json([
                'error' => 'لا يمكن حذف هذا النوع لوجود فرق مسجلة تابعة له'
            ], 422);
        }

        $courseType->delete();

        return response()->json(['success' => true]);
    }
}
