<?php

namespace App\Http\Controllers;

use App\Models\NotificationSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationSettingsController extends Controller
{
    public function index()
    {
        $settings = NotificationSetting::all()->groupBy('category');
        return Inertia::render('dashboard/notifications/NotificationSettingsPage', [
            'settings' => $settings
        ]);
    }

    public function update(Request $request, $id)
    {
        $setting = NotificationSetting::findOrFail($id);
        $setting->update([
            'is_enabled' => $request->is_enabled
        ]);

        return back()->with('success', 'تم تحديث الإعداد بنجاح');
    }
}
