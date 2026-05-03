<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\SystemSetting;
use App\Models\LedgerDefinition;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function printSettings()
    {
        $departments = Department::all();
        $defaultDept = Department::where('default', true)->first();
        
        $systemLogo = SystemSetting::get('system_logo');

        return Inertia::render('dashboard/settings/PrintSettings', [
            'departments' => $departments,
            'defaultDepartment' => $defaultDept,
            'systemLogo' => $systemLogo,
            'ledgerDefinitions' => LedgerDefinition::with(['fields' => fn($q) => $q->orderBy('sort_order')])->get(),
        ]);
    }

    public function updateDepartmentPrintSettings(Request $request, $id)
    {
        $department = Department::findOrFail($id);
        
        $data = $request->validate([
            'header_right_type' => 'required|string',
            'header_right_content' => 'nullable|string',
            'header_left_type' => 'required|string',
            'header_left_content' => 'nullable|string',
            'header_center_text' => 'nullable|string',
            'footer_text' => 'nullable|string',
            'signatures' => 'nullable|array',
            'logo' => 'nullable|string',
        ]);

        // Process base64 images if any
        if (isset($data['logo']) && str_starts_with($data['logo'], 'data:image')) {
            $data['logo'] = $this->storeBase64Image($data['logo'], 'departments');
        }
        if ($data['header_right_type'] === 'image' && str_starts_with($data['header_right_content'], 'data:image')) {
            $data['header_right_content'] = $this->storeBase64Image($data['header_right_content'], 'print_settings');
        }

        if ($data['header_left_type'] === 'image' && str_starts_with($data['header_left_content'], 'data:image')) {
            $data['header_left_content'] = $this->storeBase64Image($data['header_left_content'], 'print_settings');
        }
        
        if (isset($data['signatures']) && is_array($data['signatures'])) {
            foreach ($data['signatures'] as $side => &$signature) {
                if (isset($signature['image']) && str_starts_with($signature['image'], 'data:image')) {
                    $signature['image'] = $this->storeBase64Image($signature['image'], 'signatures');
                }
            }
        }

        $department->update($data);

        return response()->json(['success' => true, 'message' => 'تم تحديث إعدادات الطباعة بنجاح']);
    }

    public function updateSystemLogo(Request $request)
    {
        $request->validate([
            'logo' => 'required|string', // base64
        ]);

        $logoPath = $this->storeBase64Image($request->input('logo'), 'system');
        
        SystemSetting::set('system_logo', $logoPath);

        return response()->json(['success' => true, 'message' => 'تم تحديث شعار النظام بنجاح', 'logo_url' => $logoPath]);
    }

    private function storeBase64Image($base64String, $folder)
    {
        if (strpos($base64String, 'data:image') === 0) {
            $image_parts = explode(';base64,', $base64String);
            $image_base64 = base64_decode($image_parts[1]);
            $extension = 'png';
            if (str_contains($image_parts[0], 'jpeg')) $extension = 'jpg';
            if (str_contains($image_parts[0], 'svg')) $extension = 'svg';
            
            $filename = uniqid() . '.' . $extension;
            $path = $folder . '/' . $filename;
            Storage::disk('public')->put($path, $image_base64);
            return $path;
        }
        return $base64String;
    }
}
