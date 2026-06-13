<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Activitylog\Models\Activity;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Personnel;
use App\Models\User;
use Yajra\DataTables\Facades\DataTables;

class ActivityLogController extends Controller
{
    private array $personNameCache = [];

    private array $ledgerNameCache = [];

    private array $departmentNameCache = [];

    private array $subDepartmentNameCache = [];

    private array $rankNameCache = [];

    private array $rankCategoryNameCache = [];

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
            'rest' => 'الراحات',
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
            'Rest' => 'راحة',
        ];

        return $translations[$modelName] ?? $modelName;
    }

    /**
     * Resolve an activity property from current/new values first, then old values.
     */
    private function getActivityProperty(array $properties, array $keys)
    {
        foreach (['attributes', 'old'] as $group) {
            foreach ($keys as $key) {
                if (array_key_exists($key, $properties[$group] ?? [])) {
                    return $properties[$group][$key];
                }
            }
        }

        foreach ($keys as $key) {
            if (array_key_exists($key, $properties)) {
                return $properties[$key];
            }
        }

        return null;
    }

    private function normalizeIntId($value): ?int
    {
        if ($value === null || $value === '' || !is_numeric($value)) {
            return null;
        }

        return (int) $value;
    }

    private function normalizeStringId($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (string) $value;
    }

    private function resolvePersonName($personId): ?string
    {
        $personId = $this->normalizeIntId($personId);
        if ($personId === null) {
            return null;
        }

        if (!array_key_exists($personId, $this->personNameCache)) {
            $this->personNameCache[$personId] = Personnel::whereKey($personId)->value('name');
        }

        return $this->personNameCache[$personId];
    }

    private function resolveLedgerName($ledgerId): ?string
    {
        $ledgerId = $this->normalizeStringId($ledgerId);
        if ($ledgerId === null) {
            return null;
        }

        if (!array_key_exists($ledgerId, $this->ledgerNameCache)) {
            $this->ledgerNameCache[$ledgerId] = LedgerDefinition::whereKey($ledgerId)->value('name') ?: $this->translateLedgerId($ledgerId);
        }

        return $this->ledgerNameCache[$ledgerId];
    }

    private function resolveDepartmentName($deptId): ?string
    {
        $deptId = $this->normalizeIntId($deptId);
        if ($deptId === null) {
            return null;
        }

        if (!array_key_exists($deptId, $this->departmentNameCache)) {
            $this->departmentNameCache[$deptId] = \App\Models\Department::whereKey($deptId)->value('name');
        }

        return $this->departmentNameCache[$deptId];
    }

    private function resolveSubDepartmentName($subDeptId): ?string
    {
        $subDeptId = $this->normalizeIntId($subDeptId);
        if ($subDeptId === null) {
            return null;
        }

        if (!array_key_exists($subDeptId, $this->subDepartmentNameCache)) {
            $this->subDepartmentNameCache[$subDeptId] = \App\Models\SubDepartment::whereKey($subDeptId)->value('name');
        }

        return $this->subDepartmentNameCache[$subDeptId];
    }

    private function resolveRankName($rankId): ?string
    {
        $rankId = $this->normalizeIntId($rankId);
        if ($rankId === null) {
            return null;
        }

        if (!array_key_exists($rankId, $this->rankNameCache)) {
            $this->rankNameCache[$rankId] = \App\Models\Rank::whereKey($rankId)->value('title');
        }

        return $this->rankNameCache[$rankId];
    }

    private function resolveRankCategoryName($rankCatId): ?string
    {
        $rankCatId = $this->normalizeIntId($rankCatId);
        if ($rankCatId === null) {
            return null;
        }

        if (!array_key_exists($rankCatId, $this->rankCategoryNameCache)) {
            $this->rankCategoryNameCache[$rankCatId] = \App\Models\RankCategory::whereKey($rankCatId)->value('title');
        }

        return $this->rankCategoryNameCache[$rankCatId];
    }

    private function formatLedgerTarget(?string $personName, ?string $ledgerName, $entryId = null): ?string
    {
        if ($personName && $ledgerName) {
            return "{$personName} - {$ledgerName}";
        }

        if ($personName) {
            return "الفرد: {$personName}";
        }

        if ($ledgerName) {
            return $ledgerName;
        }

        if ($entryId) {
            return "إدخال في دفتر #{$entryId}";
        }

        return null;
    }

    private array $resolvedSubjectContexts = [];

    private function getSubjectContext(string $subjectType, $subjectId): array
    {
        $key = "{$subjectType}:{$subjectId}";
        if (array_key_exists($key, $this->resolvedSubjectContexts)) {
            return $this->resolvedSubjectContexts[$key];
        }

        $context = ['person_id' => null, 'ledger_id' => null];

        // 1. Try to find the live subject if it still exists
        try {
            $subject = $subjectType::find($subjectId);
            if ($subject) {
                if ($subject instanceof LedgerEntry) {
                    $context['person_id'] = $subject->person_id;
                    $context['ledger_id'] = $subject->ledger_id;
                } elseif ($subject instanceof LedgerEntryValue) {
                    $context['person_id'] = $subject->entry?->person_id;
                    $context['ledger_id'] = $subject->entry?->ledger_id;
                }
                $this->resolvedSubjectContexts[$key] = $context;
                return $context;
            }
        } catch (\Exception $e) {
            // Ignore
        }

        // 2. Scan activity log entries for this subject to extract context fields
        $activities = Activity::where('subject_type', $subjectType)
            ->where('subject_id', $subjectId)
            ->get();

        foreach ($activities as $act) {
            $props = $act->properties->toArray();
            
            $personId = $this->getActivityProperty($props, ['person_id', 'personnel_id', 'personId', 'personnelId']);
            $ledgerId = $this->getActivityProperty($props, ['ledger_id', 'ledgerId']);

            if ($personId) {
                $context['person_id'] = $personId;
            }
            if ($ledgerId) {
                $context['ledger_id'] = $ledgerId;
            }

            if ($context['person_id'] && $context['ledger_id']) {
                break;
            }
        }

        // 3. Special case for LedgerEntryValue: resolve parent LedgerEntry context recursively
        if ($subjectType === 'App\Models\LedgerEntryValue' || class_basename($subjectType) === 'LedgerEntryValue') {
            $entryId = null;
            foreach ($activities as $act) {
                $props = $act->properties->toArray();
                $entryId = $this->getActivityProperty($props, ['entry_id', 'entryId']);
                if ($entryId) {
                    break;
                }
            }

            if ($entryId) {
                $entryContext = $this->getSubjectContext('App\Models\LedgerEntry', $entryId);
                if ($entryContext['person_id']) {
                    $context['person_id'] = $entryContext['person_id'];
                }
                if ($entryContext['ledger_id']) {
                    $context['ledger_id'] = $entryContext['ledger_id'];
                }
            }
        }

        $this->resolvedSubjectContexts[$key] = $context;
        return $context;
    }

    private function resolveLedgerEntryTarget(Activity $activity): string
    {
        $context = $this->getSubjectContext($activity->subject_type, $activity->subject_id);

        $personName = $context['person_id'] ? $this->resolvePersonName($context['person_id']) : null;
        $ledgerName = $context['ledger_id'] ? $this->resolveLedgerName($context['ledger_id']) : null;

        return $this->formatLedgerTarget(
            $personName,
            $ledgerName,
            $activity->subject_id
        ) ?: "إدخال في دفتر #{$activity->subject_id}";
    }

    private function resolveLedgerEntryValueTarget(Activity $activity): string
    {
        $context = $this->getSubjectContext($activity->subject_type, $activity->subject_id);

        $personName = $context['person_id'] ? $this->resolvePersonName($context['person_id']) : null;
        $ledgerName = $context['ledger_id'] ? $this->resolveLedgerName($context['ledger_id']) : null;

        return $this->formatLedgerTarget(
            $personName,
            $ledgerName,
            $activity->subject_id
        ) ?: "قيمة إدخال دفتر #{$activity->subject_id}";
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
                        return $this->resolveLedgerEntryTarget($activity);
                    }

                    if ($type === 'LedgerEntryValue') {
                        return $this->resolveLedgerEntryValueTarget($activity);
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

                    if ($type === 'Rest') {
                        $rest = $activity->subject;
                        if ($rest) {
                            $rest->loadMissing('personnel:id,name');
                            if ($rest->personnel) {
                                return "راحة للفرد: {$rest->personnel->name}";
                            }
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $personId = $this->getActivityProperty($props, ['personnel_id', 'person_id', 'personId', 'personnelId']);
                        if ($personId) {
                            $personName = $this->resolvePersonName($personId);
                            if ($personName) {
                                return "راحة للفرد: {$personName}";
                            }
                        }

                        return "راحة #{$activity->subject_id}";
                    }

                    if ($type === 'SubDepartment') {
                        $subDept = $activity->subject;
                        if ($subDept) {
                            return "جهة فرعية: {$subDept->name}";
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $name = ($props['old']['name'] ?? null) ?: ($props['attributes']['name'] ?? null);
                        if ($name) {
                            return "جهة فرعية: {$name}";
                        }

                        $resolvedName = $this->resolveSubDepartmentName($activity->subject_id);
                        if ($resolvedName) {
                            return "جهة فرعية: {$resolvedName}";
                        }

                        return "جهة فرعية #{$activity->subject_id}";
                    }

                    if ($type === 'Department') {
                        $dept = $activity->subject;
                        if ($dept) {
                            return "جهة: {$dept->name}";
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $name = ($props['old']['name'] ?? null) ?: ($props['attributes']['name'] ?? null);
                        if ($name) {
                            return "جهة: {$name}";
                        }

                        $resolvedName = $this->resolveDepartmentName($activity->subject_id);
                        if ($resolvedName) {
                            return "جهة: {$resolvedName}";
                        }

                        return "جهة #{$activity->subject_id}";
                    }

                    if ($type === 'Rank') {
                        $rank = $activity->subject;
                        if ($rank) {
                            return "درجة: {$rank->title}";
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $title = ($props['old']['title'] ?? null) ?: ($props['attributes']['title'] ?? null);
                        if ($title) {
                            return "درجة: {$title}";
                        }

                        $resolvedTitle = $this->resolveRankName($activity->subject_id);
                        if ($resolvedTitle) {
                            return "درجة: {$resolvedTitle}";
                        }

                        return "درجة #{$activity->subject_id}";
                    }

                    if ($type === 'RankCategory') {
                        $rankCat = $activity->subject;
                        if ($rankCat) {
                            return "فئة رتب: {$rankCat->title}";
                        }
                        
                        // Fallback using properties
                        $props = $activity->properties->toArray();
                        $title = ($props['old']['title'] ?? null) ?: ($props['attributes']['title'] ?? null);
                        if ($title) {
                            return "فئة رتب: {$title}";
                        }

                        $resolvedTitle = $this->resolveRankCategoryName($activity->subject_id);
                        if ($resolvedTitle) {
                            return "فئة رتب: {$resolvedTitle}";
                        }

                        return "فئة رتب #{$activity->subject_id}";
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
        $userIds = Activity::distinct()->pluck('causer_id')->filter();
        $users = User::whereIn('id', $userIds)->select('id', 'name')->get()->map(function($u) {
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
