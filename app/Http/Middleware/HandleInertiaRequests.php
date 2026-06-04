<?php

namespace App\Http\Middleware;

use App\Models\Notification;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();

        // تحميل الـ Department مرة واحدة فقط مع Cache لمدة 5 دقائق
        $defaultDept = \Illuminate\Support\Facades\Cache::remember('default_department', 300, function () {
            return \App\Models\Department::where('default', true)->first();
        });
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        // تحميل الـ System Logo مع Cache لمدة 10 دقائق
        $systemLogo = \Illuminate\Support\Facades\Cache::remember('system_logo', 600, function () {
            return \App\Models\SystemSetting::get('system_logo');
        });

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user,
                // Spatie تعمل cache تلقائي للـ permissions — هنا مش بيحصل query جديدة بعد أول مرة
                'permissions' => $user ? $user->getAllPermissions()->pluck('name')->toArray() : [],
                'roles' => $user ? $user->getRoleNames()->toArray() : [],
            ],
            'sidebarOpen' => !$request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // الـ Notifications مش بتتحمل إلا لو المستخدم logged in ومش على صفحة الـ login
            'globalNotifications' => [
                'unreadCount' => ($user && $user->can('view-notifications')) ? Notification::where('read', false)->forDepartment($defaultDeptId)->count() : 0,
                'recent' => ($user && $user->can('view-notifications')) ? Notification::with('actor')->orderBy('created_at', 'desc')->forDepartment($defaultDeptId)->take(8)->get()->map(function ($n) {
                    return [
                        'id' => $n->id,
                        'type' => $n->type,
                        'category' => $n->category,
                        'read' => $n->read,
                        'title' => $n->title,
                        'message' => $n->message,
                        'actor_name' => $n->actor ? $n->actor->name : null,
                        'created_at' => $n->created_at,
                        'related_model_type' => $n->related_model_type,
                        'related_model_id' => $n->related_model_id,
                        'metadata' => $n->metadata,
                    ];
                }) : [],
            ],
            'systemLogo' => $systemLogo,
            'defaultDepartment' => $defaultDept,
        ];
    }
}
