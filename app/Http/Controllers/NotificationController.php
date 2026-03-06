<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $query = Notification::orderBy('created_at', 'desc');

        if ($request->has('filter')) {
            if ($request->filter === 'unread') {
                $query->where('read', false);
            } elseif ($request->filter === 'read') {
                $query->where('read', true);
            }
        }

        $notifications = $query->paginate(20)->withQueryString();

        return Inertia::render('dashboard/notifications/NotificationsPage', [
            'notifications' => $notifications,
            'unreadCount' => Notification::where('read', false)->count()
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
        return response()->json([
            'count' => Notification::where('read', false)->count()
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

        return response()->json([
            'unreadCount' => Notification::where('read', false)->count(),
            'recent' => Notification::where('read','0')->orderBy('created_at', 'desc')->take(8)->get()
        ]);
    }
}
