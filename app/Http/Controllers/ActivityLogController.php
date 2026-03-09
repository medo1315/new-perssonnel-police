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
     * Translate ledger id to readable name
     */
    private function translateLedgerId(string $ledgerId): string
    {
        $translations = [
            'weapons-ban-criminal-ledger' => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (جنائي)',
            'leave-balance-ledger' => 'دفتر رصيد الاجازات',
            'weapons-ban-political-ledger' => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (سياسي)',
            'weapons-ban-medical-ledger' => 'دفتر قيد الأفراد الممنوعين من حمل السلاح (طبي)',
            'reserve-transfer-ledger' => 'دفتر النقل للاحتياط',
            'alimony-ledger' => 'دفتر النفقة الشرعية',
            'installments-ledger' => 'دفتر الاقساط الشهرية',
            'medical-decisions-ledger' => 'دفتـــر قيد الافراد العاملين بالقرارات الطبية',
            'high-qualifications-ledger' => 'دفتر الافراد الحاصلين علي مؤهلات عليا',
            'incentive-bonuses-ledger' => 'دفتــــــــــر العـــلاوات التشجيعيــــة',
            'bonuses-register-ledger' => 'دفــــتر قيد العلاوات',
            'suspended-personnel-ledger' => 'دفــــتر قيد الموقوفين عن العمل',
            'absent-personnel-ledger' => 'دفتر قيد الأفــــــراد المنقطعين عن العمل',
            'penalties-clearance-ledger' => 'دفتر محـــو الجزاءات الإدارية',
            'minor-penalties-ledger' => 'دفتـــر الجــــزاءات صغــــري',
            'major-penalties-ledger' => 'دفتـــر الجــــزاءات كبــــري',
            'memorandum-census-ledger' => 'دفتـــر حصر المذكـــــرات',
            'monthly-installments-ledger' => 'دفتـــــــر الاقـــــســـــــاط الشهــــــــرية',
            'promotions-ledger' => 'دفتــــر قيد الترقيات (عادية - استثنائية)',
            'officers-delegated-work-ledger' => 'دفتر قيد الأمناء المسند اليهم بعض أعمال السادة الضباط',
            'external-delegation-ledger' => 'دفتر الندب الخارجي',
            'probation-period-ledger' => 'دفتر الموضوعين تحت الأختبار والمرجأ تثبيتهم',
            'internal-delegation-ledger' => 'دفتر الندب الداخلي',
            'complaints-ledger' => 'دفتر قيــــد الشكـــــاوي',
            'evaluation-confirmation-ledger' => 'دفتر التقييم و التثبيت',
            'promotions-assistants-ledger' => 'دفتر الترقيات (عادية / استثنائية) (معاونين)',
            'promotions-deputies-ledger' => 'دفتر الترقيات (عادية / استثنائية) (مساعدين)',
            'promotion-training-groups-ledger' => 'دفتر فرق التأهيل للترقي',
            'internal-transfers-ledger' => 'دفتر التنقلات الداخلية',
            'secret-reports-appeal-ledger' => 'دفتر التظلم من التقارير السرية',
            'external-departments-transfers-ledger' => 'دفتر تنقلات الأفراد خارج الإداره',
            'postponed-promotions-ledger' => 'دفــــتر قيد الافراد المؤجلة ترقيتهم',
            'officers-candidates-ledger' => 'دفـــــتر قيد الامناء المرشحين لكادر الضباط',
            'assistants-candidates-ledger' => 'دفـــــتر قيد الأفراد المرشحين لكادر الأمناء',
            'secret-reports-ledger' => 'دفتـــــــر التقاريــــــــــر السريــــــــــــية',
            'educational-teams-officers-ledger' => 'حصر الفرق التعليمية (صف)',
            'educational-teams-soldiers-ledger' => 'حصر الفرق التعليمية (جنود)',
            'educational-teams-assistants-ledger' => 'حصر الفرق التعليمية (أمناء ومساعدين)',
            'general-periodic-training-category-one-ledger' => 'دفتر الفرق الدورية العامة - الفئة الأولى',
            'general-periodic-training-category-two-ledger' => 'دفتر الفرق الدورية العامة - الفئة الثانية',
            'general-periodic-training-category-three-ledger' => 'دفتر الفرق الدورية العامة - الفئة الثالثة',
            'disease-reporting-ledger' => 'دفتر قيد الإبلاغ بالمرضى للأفراد',
            'annual-leave-ledger' => 'دفتر الأجازات الدورية',
            'cultural-parade-ledger' => 'دفتر طابور الثقافة',
        ];

        return $translations[$ledgerId] ?? $ledgerId;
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

        // Log request parameters for debugging
        \Illuminate\Support\Facades\Log::debug('Activity Log Filter Params:', $request->only([
            'log_name', 'event_type', 'subject_type', 'causer_type', 'causer_id', 'from_date', 'to_date', 'personnel_id', 'ledger_id'
        ]));

        // Filter by log_name if provided
        if ($request->filled('log_name')) {
            $query->where('log_name', $request->log_name);
        }

        // Filter by event type (description) if provided
        if ($request->filled('event_type')) {
            $query->where('description', $request->event_type);
        }

        // Filter by subject_type if provided
        if ($request->filled('subject_type')) {
            $query->where('subject_type', $request->subject_type);
        }

        // Filter by causer type if provided
        if ($request->filled('causer_type')) {
            $query->where('causer_type', $request->causer_type);
        }

        // Filter by causer_id if provided
        if ($request->filled('causer_id')) {
            $query->where('causer_id', $request->causer_id);
        }

        // Filter by date range - Normalize dates (some pickers send YYYY/MM/DD)
        if ($request->filled('from_date')) {
            $fromDate = str_replace('/', '-', $request->from_date);
            $query->whereDate('created_at', '>=', $fromDate);
        }
        if ($request->filled('to_date')) {
            $toDate = str_replace('/', '-', $request->to_date);
            $query->whereDate('created_at', '<=', $toDate);
        }

        // Filter by personnel_id if provided
        $personnelId = $request->input('personnel_id');
        if (!empty($personnelId)) {
            $query->where(function ($q) use ($personnelId) {
                // Live records
                $q->where(function ($sq) use ($personnelId) {
                    $sq->where('subject_type', 'App\Models\Personnel')
                       ->where('subject_id', $personnelId);
                })
                ->orWhere(function ($sq) use ($personnelId) {
                    $sq->where('subject_type', 'App\Models\PersonnelRecord')
                       ->whereIn('subject_id', \App\Models\PersonnelRecord::where('personnel_id', $personnelId)->pluck('id'));
                })
                ->orWhere(function ($sq) use ($personnelId) {
                    $sq->where('subject_type', 'App\Models\LedgerEntry')
                       ->whereIn('subject_id', \App\Models\LedgerEntry::where('person_id', $personnelId)->pluck('id'));
                })
                ->orWhere(function ($sq) use ($personnelId) {
                    $sq->where('subject_type', 'App\Models\LedgerEntryValue')
                       ->whereIn('subject_id', \App\Models\LedgerEntryValue::whereHas('entry', function($entryQuery) use ($personnelId) {
                           $entryQuery->where('person_id', $personnelId);
                       })->pluck('id'));
                })
                // Historical records in properties
                ->orWhere('properties->old->personnel_id', $personnelId)
                ->orWhere('properties->attributes->personnel_id', $personnelId)
                ->orWhere('properties->old->person_id', $personnelId)
                ->orWhere('properties->attributes->person_id', $personnelId);
            });
        }

        // Filter by ledger_id if provided
        $lid = $request->input('ledger_id');
        if (!empty($lid)) {
            $query->where(function ($q) use ($lid) {
                // From entries
                $q->where(function ($sq) use ($lid) {
                    $sq->where('subject_type', 'App\Models\LedgerEntry')
                       ->whereIn('subject_id', \App\Models\LedgerEntry::where('ledger_id', $lid)->pluck('id'));
                })
                // From entry values
                ->orWhere(function ($sq) use ($lid) {
                    $sq->where('subject_type', 'App\Models\LedgerEntryValue')
                       ->whereIn('subject_id', \App\Models\LedgerEntryValue::whereHas('entry', function($entryQuery) use ($lid) {
                           $entryQuery->where('ledger_id', $lid);
                       })->pluck('id'));
                })
                // From definition itself
                ->orWhere(function ($sq) use ($lid) {
                    $sq->where('subject_type', 'App\Models\LedgerDefinition')
                       ->where('subject_id', $lid);
                })
                // From properties (historical/deleted)
                ->orWhere('properties->old->ledger_id', $lid)
                ->orWhere('properties->attributes->ledger_id', $lid)
                ->orWhere('properties->ledger_id', $lid);
            });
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
                if ($activity->subject_type) {
                    $type = class_basename($activity->subject_type);
                    
                    // Case-specific formatting
                    if ($type === 'LedgerEntry') {
                        $ledgerEntry = $activity->subject;
                        if ($ledgerEntry && $ledgerEntry->ledger) {
                            return $ledgerEntry->ledger->name;
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $ledgerId = ($props['old']['ledger_id'] ?? null) ?: ($props['attributes']['ledger_id'] ?? null);
                        
                        if ($ledgerId) {
                            return $this->translateLedgerId($ledgerId);
                        }
                        
                        return "إدخال في دفتر #{$activity->subject_id}";
                    }

                    if ($type === 'LedgerDefinition') {
                        $ledger = $activity->subject;
                        if ($ledger) {
                            return $ledger->name;
                        }
                        return $this->translateLedgerId($activity->subject_id);
                    }
                    
                    if ($type === 'PersonnelRecord') {
                        $record = $activity->subject;
                        if ($record) {
                            return "سجل: " . ($record->record_type ?: 'غير محدد');
                        }
                        
                        // Fallback
                        $props = $activity->properties->toArray();
                        $recordType = ($props['old']['record_type'] ?? null) ?: ($props['attributes']['record_type'] ?? null);
                        
                        if ($recordType) {
                            return "سجل: " . $recordType;
                        }
                        
                        return "سجل فرد #{$activity->subject_id}";
                    }

                    if ($type === 'Personnel') {
                        $person = $activity->subject;
                        if ($person) {
                            return "الفرد: {$person->name}";
                        }
                        
                        // Fallback
                        $props = $activity->properties->toArray();
                        $name = ($props['old']['name'] ?? null) ?: ($props['attributes']['name'] ?? null);
                        
                        if ($name) {
                            return "الفرد: " . $name;
                        }

                        return "فرد #{$activity->subject_id}";
                    }

                    if ($type === 'User') {
                        $user = $activity->subject;
                        if ($user) {
                            return "مستخدم: {$user->name}";
                        }
                        
                        // Fallback
                        $props = $activity->properties->toArray();
                        $name = ($props['old']['name'] ?? null) ?: ($props['attributes']['name'] ?? null);
                        
                        if ($name) {
                            return "مستخدم: " . $name;
                        }
                        
                        return "مستخدم #{$activity->subject_id}";
                    }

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

    /**
     * Get available ledgers for filtering
     */
    public function getLedgers()
    {
        $ledgers = \App\Models\LedgerDefinition::select('id', 'name')->get()->map(function($l) {
            return [
                'value' => $l->id,
                'label' => $l->name
            ];
        });
        
        return response()->json([
            'success' => true,
            'ledgers' => $ledgers,
        ]);
    }

    /**
     * Get available users (causers) for filtering
     */
    public function getUsers()
    {
        $userIds = \Spatie\Activitylog\Models\Activity::distinct()->pluck('causer_id')->filter();
        $users = \App\Models\User::whereIn('id', $userIds)->select('id', 'name')->get()->map(function($u) {
            return [
                'value' => $u->id,
                'label' => $u->name
            ];
        });
        
        return response()->json([
            'success' => true,
            'users' => $users,
        ]);
    }
}
