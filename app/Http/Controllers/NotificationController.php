<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Notification::orderBy('created_at', 'desc')->forDepartment($defaultDeptId);

        if ($request->has('filter')) {
            if ($request->filter === 'unread') {
                $query->where('read', false);
            } elseif ($request->filter === 'read') {
                $query->where('read', true);
            }
        }

        $allNotificationsQuery = clone $query;
        $unreadCount = (clone $query)->where('read', false)->count();
        $readCount = (clone $query)->where('read', true)->count();
        $allCount = $query->count();

        $notifications = $query->paginate(20)->withQueryString();

        return Inertia::render('dashboard/notifications/NotificationsPage', [
            'notifications' => $notifications,
            'allCount' => $allCount,
            'unreadCount' => $unreadCount,
            'readCount' => $readCount,
        ]);
    }

    public function markAsRead($id)
    {
        $notification = Notification::findOrFail($id);
        $notification->update(['read' => true]);

        return back();
    }

    public function markAllAsRead()
    {
        Notification::where('read', false)->update(['read' => true]);

        return back();
    }

    public function destroy($id)
    {
        $notification = Notification::findOrFail($id);
        $notification->delete();

        return back();
    }

    public function getUnreadCount()
    {
        $query = Notification::where('read', false);
        $this->applyDepartmentFilter($query);
        
        return response()->json([
            'count' => $query->count()
        ]);
    }

    public function getLatest(Request $request)
    {
        $user = $request->user();
        
        if (!$user || !$user->can('view-notifications')) {
            return response()->json([
                'unreadCount' => 0,
                'recent' => []
            ], 403);
        }

        $unreadQuery = Notification::where('read', false);
        $this->applyDepartmentFilter($unreadQuery);

        $recentQuery = Notification::where('read','0')->orderBy('created_at', 'desc')->take(8);
        $this->applyDepartmentFilter($recentQuery);

        return response()->json([
            'unreadCount' => $unreadQuery->count(),
            'recent' => $recentQuery->get()
        ]);
    }

    protected function applyDepartmentFilter($query)
    {
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query->forDepartment($defaultDeptId);
    }
}
