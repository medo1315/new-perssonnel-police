<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function index()
    {
        $roles = Role::with('permissions')
            ->withCount('users')
            ->get()
            ->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'display_name' => $role->display_name ?? $role->name,
                    'description' => $role->description ?? '',
                    'permissions' => $role->permissions->pluck('name')->toArray(),
                    'users_count' => $role->users_count,
                    'created_at' => $role->created_at->format('Y-m-d'),
                ];
            });

        return response()->json($roles);
    }

    public function show(Role $role)
    {
        $role->load('permissions');
        $role->loadCount('users');

        return response()->json([
            'id' => $role->id,
            'name' => $role->name,
            'display_name' => $role->display_name ?? $role->name,
            'description' => $role->description ?? '',
            'permissions' => $role->permissions->pluck('name')->toArray(),
            'users_count' => $role->users_count,
            'created_at' => $role->created_at->format('Y-m-d'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:roles,name',
            'display_name' => 'required|string',
            'description' => 'nullable|string',
            'permissions' => 'array',
        ]);

        $role = Role::create([
            'name' => $validated['name'],
            'display_name' => $validated['display_name'],
            'description' => $validated['description'] ?? null,
            'guard_name' => 'web',
        ]);

        if (isset($validated['permissions'])) {
            $role->givePermissionTo($validated['permissions']);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم إنشاء الدور بنجاح',
            'role' => $role->load('permissions'),
        ], 201);
    }

    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'display_name' => 'sometimes|string',
            'description' => 'nullable|string',
            'permissions' => 'sometimes|array',
        ]);

        $updateData = [];
        if (isset($validated['display_name'])) {
            $updateData['display_name'] = $validated['display_name'];
        }
        if (isset($validated['description'])) {
            $updateData['description'] = $validated['description'];
        }

        if (!empty($updateData)) {
            $role->update($updateData);
        }

        if (isset($validated['permissions'])) {
            $role->syncPermissions($validated['permissions']);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث الدور بنجاح',
            'role' => $role->load('permissions'),
        ]);
    }

    public function destroy(Role $role)
    {
        // Prevent deleting default roles
        if (in_array($role->name, ['officer', 'soldier'])) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكن حذف الأدوار الافتراضية',
            ], 403);
        }

        $role->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الدور بنجاح',
        ]);
    }

    public function permissions()
    {
        $permissions = Permission::all()->map(function ($permission) {
            return [
                'id' => $permission->id,
                'name' => $permission->name,
                'display_name' => $permission->display_name ?? $permission->name,
            ];
        });

        return response()->json($permissions);
    }
}
