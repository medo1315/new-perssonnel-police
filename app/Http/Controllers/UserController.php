<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Yajra\DataTables\Facades\DataTables;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    /**
     * Display the user management page.
     */
    public function index()
    {
        $roles = Role::all()->map(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'display_name' => $role->display_name ?? $role->name,
                'description' => $role->description ?? '',
                'permissions' => $role->permissions->pluck('name')->toArray(),
                'users_count' => $role->users()->count(),
            ];
        });

        return Inertia::render('dashboard/users/all', [
            'roles' => $roles,
        ]);
    }

    /**
     * Get users list for DataTables.
     */
    public function all(Request $request)
    {
        $query = User::with('roles');

        if ($request->has('search.value') && $request->input('search.value') !== null) {
            $search = $request->input('search.value');
            $query->where(function($q) use ($search) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'name', $search);
                $q->orWhere('email', 'like', '%' . $search . '%');
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'department', $search);
            });
        }

        return DataTables::of($query)
            ->addColumn('status_label', function($user) {
                return $user->status === 'active' ? 'نشط' : 'معطل';
            })
            ->addColumn('role', function($user) {
                return $user->roles->first()?->name ?? null;
            })
            ->addColumn('role_display_name', function($user) {
                return $user->roles->first()?->display_name ?? 'بدون دور';
            })
            ->addColumn('permissions', function($user) {
                return $user->getAllPermissions()->pluck('name')->toArray();
            })
            ->make(true);
    }

    /**
     * Show the form for creating a new user.
     */
    public function create()
    {
        $roles = Role::all()->map(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'display_name' => $role->display_name ?? $role->name,
                'description' => $role->description ?? '',
            ];
        });

        return Inertia::render('dashboard/users/add', [
            'roles' => $roles,
        ]);
    }

    /**
     * Show the form for editing a user.
     */
    public function edit(User $user)
    {
        $roles = Role::all()->map(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'display_name' => $role->display_name ?? $role->name,
                'description' => $role->description ?? '',
            ];
        });

        // Get user's current role
        $userRole = $user->roles->first();

        return Inertia::render('dashboard/users/edit', [
            'roles' => $roles,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'department' => $user->department,
                'status' => $user->status,
                'role' => $userRole?->name,
                'role_display_name' => $userRole?->display_name ?? 'بدون دور',
                'created_at' => $user->created_at,
            ],
        ]);
    }

    /**
     * Store a new user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', Password::defaults()],
            'department' => ['nullable', 'string', 'max:255'],
            'role' => ['required', 'string', 'exists:roles,name'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'department' => $validated['department'] ?? null,
            'status' => 'active',
        ]);

        // Assign role to user
        $user->assignRole($validated['role']);

        return response()->json([
            'success' => true,
            'message' => 'تم إضافة المستخدم بنجاح',
            'user' => $user,
        ]);
    }

    /**
     * Update an existing user.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'password' => ['nullable', Password::defaults()],
            'department' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', 'string', 'exists:roles,name'],
        ]);

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->department = $validated['department'] ?? null;

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        // Update role if provided
        if (isset($validated['role'])) {
            $user->syncRoles([$validated['role']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث بيانات المستخدم بنجاح',
            'user' => $user,
        ]);
    }

    /**
     * Toggle user status (active/inactive).
     */
    public function toggleStatus(User $user)
    {
        $user->status = $user->status === 'active' ? 'inactive' : 'active';
        $user->save();

        $statusText = $user->status === 'active' ? 'تفعيل' : 'تعطيل';

        return response()->json([
            'success' => true,
            'message' => "تم {$statusText} المستخدم بنجاح",
            'user' => $user,
        ]);
    }

    /**
     * Delete a user.
     */
    public function destroy(User $user)
    {
        // Prevent deleting current user
        if (Auth::check() && $user->id === Auth::user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكن حذف حسابك الشخصي',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف المستخدم بنجاح',
        ]);
    }

    /**
     * Get all roles with their permissions.
     */
    public function getRoles()
    {
        $roles = Role::with('permissions')->get()->map(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'display_name' => $role->display_name ?? $role->name,
                'permissions' => $role->permissions->map(function ($permission) {
                    return [
                        'name' => $permission->name,
                        'display_name' => $permission->display_name ?? $permission->name,
                    ];
                }),
            ];
        });

        return response()->json($roles);
    }
}
