<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Activitylog\Models\Activity;
use Yajra\DataTables\Facades\DataTables;

class ActivityLogController extends Controller
{
    /**
     * Translate event description to Arabic
     */
    private function translateDescription(string $description): string
    {
        $translations = [
            'created' => 'إنشاء',
            'updated' => 'تحديث',
            'deleted' => 'حذف',
        ];

        return $translations[$description] ?? $description;
    }

    /**
     * Translate log name to Arabic
     */
    private function translateLogName(string $logName): string
    {
        $translations = [
            'default' => 'افتراضي',
            'personnel' => 'الأفراد',
            'user' => 'المستخدمين',
            'department' => 'الجهات',
            'rank' => 'الدرجات',
            'record' => 'السجلات',
            'attachment' => 'المرفقات',
            'ledger' => 'الدفاتر',
        ];

        return $translations[$logName] ?? $logName;
    }

    /**
     * Translate model name to Arabic
     */
    private function translateModelName(string $modelName): string
    {
        $translations = [
            'Personnel' => 'فرد',
            'PersonnelRecord' => 'سجل فرد',
            'PersonnelRecordAttachment' => 'مرفق سجل',
            'Department' => 'جهة',
            'SubDepartment' => 'قسم فرعي',
            'Rank' => 'درجة',
            'RankCategory' => 'فئة رتب',
            'User' => 'مستخدم',
            'Governate' => 'محافظة',
            'LedgerDefinition' => 'تعريف دفتر',
            'LedgerEntry' => 'إدخال دفتر',
            'LedgerEntryValue' => 'قيمة إدخال',
            'LedgerField' => 'حقل دفتر',
            'PersonRecord' => 'سجل شخص',
        ];

        return $translations[$modelName] ?? $modelName;
    }

    /**
     * Display the activity log page
     */
    public function index()
    {
        return Inertia::render('dashboard/activity-log/all');
    }

    /**
     * Get activity logs for DataTable
     */
    public function list(Request $request)
    {
        $query = Activity::with('causer', 'subject');
            // ->orderBy('created_at', 'desc'); // Remove default order, let DataTable handle it

        // Filter by log_name if provided
        if ($request->has('log_name') && $request->log_name) {
            $query->where('log_name', $request->log_name);
        }

        // Filter by event type (description) if provided
        if ($request->has('event_type') && $request->event_type) {
            $query->where('description', $request->event_type);
        }

        // Filter by subject_type if provided
        if ($request->has('subject_type') && $request->subject_type) {
            $query->where('subject_type', $request->subject_type);
        }

        // Filter by causer type if provided
        if ($request->has('causer_type') && $request->causer_type) {
            $query->where('causer_type', $request->causer_type);
        }

        // Filter by date range
        if ($request->has('from_date') && $request->from_date) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date') && $request->to_date) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        return DataTables::of($query)
            ->editColumn('description', function($activity) {
                return $this->translateDescription($activity->description);
            })
            ->editColumn('log_name', function($activity) {
                return $this->translateLogName($activity->log_name);
            })
            ->addColumn('causer_name', function($activity) {
                if ($activity->causer) {
                    return $activity->causer->name ?? 'النظام';
                }
                return 'النظام';
            })
            ->orderColumn('causer_name', function ($query, $order) {
                $query->orderBy('causer_id', $order);
            })
            ->addColumn('subject_info', function($activity) {
                if ($activity->subject) {
                    $type = class_basename($activity->subject_type);
                    $translatedType = $this->translateModelName($type);
                    return "{$translatedType} #{$activity->subject_id}";
                }
                return '-';
            })
            ->orderColumn('subject_info', function ($query, $order) {
                 $query->orderBy('subject_id', $order);
            })
            ->addColumn('formatted_date', function($activity) {
                return $activity->created_at->format('Y-m-d h:i:s A');
            })
            ->orderColumn('formatted_date', function ($query, $order) {
                $query->orderBy('created_at', $order);
            })
            ->addColumn('changes', function($activity) {
                $changes = [];
                if ($activity->properties->has('old')) {
                    $changes['old'] = $activity->properties->get('old');
                }
                if ($activity->properties->has('attributes')) {
                    $changes['new'] = $activity->properties->get('attributes');
                }
                return $changes;
            })
            ->make(true);
    }

    /**
     * Get available log names for filtering
     */
    public function getLogNames()
    {
        $logNames = Activity::distinct()->pluck('log_name')->filter()->values();
        
        return response()->json([
            'success' => true,
            'log_names' => $logNames,
        ]);
    }

    /**
     * Get available event types (descriptions) for filtering
     */
    public function getEventTypes()
    {
        $eventTypes = Activity::distinct()->pluck('description')->filter()->values();
        
        // Add translations
        $translatedTypes = $eventTypes->map(function($type) {
            return [
                'value' => $type,
                'label' => $this->translateDescription($type),
            ];
        });
        
        return response()->json([
            'success' => true,
            'event_types' => $translatedTypes,
        ]);
    }

    /**
     * Get available subject types for filtering
     */
    public function getSubjectTypes()
    {
        $subjectTypes = Activity::distinct()->pluck('subject_type')->filter()->values();
        
        // Add translations
        $translatedTypes = $subjectTypes->map(function($type) {
            $baseName = class_basename($type);
            return [
                'value' => $type,
                'label' => $this->translateModelName($baseName),
            ];
        });
        
        return response()->json([
            'success' => true,
            'subject_types' => $translatedTypes,
        ]);
    }
}
