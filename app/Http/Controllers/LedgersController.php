<?php

namespace App\Http\Controllers;

use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\LedgerField;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Yajra\DataTables\Facades\DataTables;
use Illuminate\Support\Facades\DB;
use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Events\LedgerEntryDeleted;

use App\Traits\HasReminders;

class LedgersController extends Controller
{
    use HasReminders;
    public function index()
    {
        $ledgers = LedgerDefinition::with(['fields'])->withCount('entries')->get();
        return Inertia::render('dashboard/ledgers/grid', [
            'ledgers' => $ledgers
        ]);
    }
    public function all(Request $request)
    {
        $query = LedgerDefinition::withCount('entries')->with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }]);
        
        // Apply search filter
        if ($request->has('search.value') && !empty($request->input('search.value'))) {
            $searchTerm = $request->input('search.value');
            $query->where(function($q) use ($searchTerm) {
                $q->where('name', 'LIKE', '%' . $searchTerm . '%')
                  ->orWhere('id', 'LIKE', '%' . $searchTerm . '%')
                  ->orWhere('description', 'LIKE', '%' . $searchTerm . '%')
                  ->orWhere('category', 'LIKE', '%' . $searchTerm . '%');
            });
        }
        
        return DataTables::of($query)->make(true);  
    }
    public function viewLedger($id)
    {
        if ($id === 'cultural-parade-ledger') {
            return redirect()->route('cultural-parade.index', request()->query());
        }

        if ($id === 'promotions-ledger') {
            return redirect()->route('promotions.index', request()->query());
        }

        $ledger = LedgerDefinition::with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }])->findOrFail($id);
        return Inertia::render('dashboard/ledgers/view',[
            'ledger' => $ledger
        ]);
    }

    public function categoryView($category)
    {
        $category = urldecode($category);
        
        // Get ledgers in this category
        $ledgers = LedgerDefinition::with(['fields'])
            ->withCount('entries')
            ->where('category', $category)
            ->orWhere(function($q) use ($category) {
                if ($category === 'عام') {
                    $q->whereNull('category')->orWhere('category', '');
                }
            })
            ->get();

        // Get all categories for navigation
        $allLedgers = LedgerDefinition::withCount('entries')->get();
        $categories = $allLedgers->groupBy(function($ledger) {
            return $ledger->category ?: 'عام';
        })->map(function($group, $catName) {
            return [
                'name' => $catName,
                'count' => $group->count(),
                'entries' => $group->sum('entries_count'),
            ];
        })->values();

        return Inertia::render('dashboard/ledgers/category', [
            'ledgers' => $ledgers,
            'category' => $category,
            'categories' => $categories,
        ]);
    }

    public function getWeaponsBanCounts($id)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $today = date('Y-m-d');
            $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
            
            if (!$liftDateField) {
                return response()->json(['active' => 0, 'archive' => 0]);
            }

            // Get unique person's latest entry count in one pass using subqueries
            $counts = DB::table('ledger_entries as le')
                ->where('le.ledger_id', $id)
                ->whereNotNull('le.person_id')
                ->whereIn('le.id', function($q) use ($id) {
                    $q->selectRaw('MAX(id)')->from('ledger_entries')->where('ledger_id', $id)->whereNotNull('person_id')->groupBy('person_id');
                })
                ->selectRaw("
                    COUNT(CASE WHEN NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = le.id AND v.field_id = {$liftDateField->id} AND v.value_date <= '{$today}' AND v.value_date IS NOT NULL) THEN 1 END) as active,
                    COUNT(CASE WHEN EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = le.id AND v.field_id = {$liftDateField->id} AND v.value_date <= '{$today}' AND v.value_date IS NOT NULL) THEN 1 END) as archive
                ")
                ->first();

            return response()->json([
                'total' => ($counts->active ?? 0) + ($counts->archive ?? 0),
                'active' => (int)($counts->active ?? 0),
                'archive' => (int)($counts->archive ?? 0)
            ]);
        } catch (\Exception $e) {
            return response()->json(['active' => 0, 'archive' => 0, 'error' => $e->getMessage()]);
        }
    }

    public function getEntriesCount(Request $request, $id)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $query = LedgerEntry::query()->where('ledger_id', $id);

            // Apply field filters (Optimized with subqueries)
            if ($request->has('field_filters')) {
                $fieldFilters = $request->input('field_filters');
                if (is_string($fieldFilters)) $fieldFilters = json_decode($fieldFilters, true);

                if (is_array($fieldFilters)) {
                    foreach ($fieldFilters as $fieldKey => $value) {
                        if ($value === null || $value === '') continue;
                        $field = $ledger->fields->where('key', $fieldKey)->first();
                        if (!$field) continue;

                        $column = match (strtolower((string)$field->type)) {
                            'number', 'currency', 'float', 'integer' => 'value_number',
                            'date' => 'value_date',
                            'boolean' => 'value_boolean',
                            default => 'value_string',
                        };

                        if (in_array($field->type, ['date', 'datetime']) && is_string($value)) {
                            $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$field->id} AND v.{$column} LIKE ?)", [$value . '%']);
                        } else {
                            $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$field->id} AND v.{$column} = ?)", [$value]);
                        }
                    }
                }
            }

            $count = $query->count();
            $maxSerial = LedgerEntry::where('ledger_id', $id)->max('serial_number') ?? 0;
            
            return response()->json([
                'success' => true,
                'count' => $count,
                'nextSerialNumber' => $maxSerial + 1,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'count' => 0
            ], 500);
        }
    }

    public function getEntries(Request $request, $id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) { $q->orderBy('sort_order'); }])->findOrFail($id);
            $today = date('Y-m-d');
            
            // Build Base Query with Joins for Speed (Person data often needed for sorting/searching)
            $query = LedgerEntry::query()
                ->where('ledger_id', $id)
                ->leftJoin('personnel', 'ledger_entries.person_id', '=', 'personnel.id')
                ->leftJoin('ranks', 'personnel.rank_id', '=', 'ranks.id')
                ->leftJoin('departments', 'personnel.department_id', '=', 'departments.id')
                ->leftJoin('sub_departments', 'personnel.sub_department_id', '=', 'sub_departments.id')
                ->select('ledger_entries.*', 'personnel.name as person_name', 'personnel.police_number as person_police_number', 'ranks.title as person_rank_title', 'departments.name as person_department_name', 'sub_departments.name as person_sub_department_name');

            // 1. Dynamic Column Subqueries - Flatten Values for Zero N+1 Lookups
            foreach ($ledger->fields as $field) {
                $column = match (strtolower((string)$field->type)) {
                    'number', 'currency', 'float', 'integer' => 'value_number',
                    'date' => 'value_date',
                    'boolean' => 'value_boolean',
                    'json', 'multi-select', 'personnel-multi-select' => 'value_json',
                    default => 'value_string',
                };
                $query->selectRaw("(SELECT {$column} FROM ledger_entry_values WHERE entry_id = ledger_entries.id AND field_id = {$field->id} LIMIT 1) as `f_{$field->key}`");
            }

            // Filter by Active/Archive for Weapons Ban Ledgers
            if (str_contains($id, 'weapons-ban-') && $request->has('filter_by_status') && $request->input('filter_by_status') == 'true') {
                $liftDateField = $ledger->fields->where('key', 'liftDate')->first();
                $query->whereIn('ledger_entries.id', function($q) use ($id) {
                    $q->selectRaw('MAX(id)')->from('ledger_entries')->where('ledger_id', $id)->whereNotNull('person_id')->groupBy('person_id');
                });

                if ($request->has('archived') && $request->input('archived') == 'true') {
                    $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$liftDateField->id} AND v.value_date <= '{$today}' AND v.value_date IS NOT NULL)");
                } else {
                    $query->whereRaw("NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$liftDateField->id} AND v.value_date <= '{$today}' AND v.value_date IS NOT NULL)");
                }
            }

            // Filter by active_today
            if ($request->has('active_today') && $request->input('active_today') == 'true') {
                 $fromKeys = ['fromDate', 'durationFrom', 'absenceDate', 'diseaseReportingDate', 'travelDate', 'startDate', 'delegationFrom', 'secondmentStartDate'];
                 $toKeys = ['toDate', 'durationTo', 'returnDate', 'returnToWorkDate', 'endDate', 'delegationTo', 'secondmentEndDate'];
                 
                 $fromField = $ledger->fields->whereIn('key', $fromKeys)->first();
                 $toField = $ledger->fields->whereIn('key', $toKeys)->first();
                 
                 if ($fromField && $toField) {
                     $query->whereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$fromField->id} AND (v.value_date <= '{$today}' OR v.value_string <= '{$today}T23:59:59'))")
                           ->whereRaw("(NOT EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$toField->id}) OR EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$toField->id} AND (v.value_date >= '{$today}' OR v.value_string >= '{$today}T00:00:00')))");
                 }
            }

            // Filter by person_id
            if ($request->has('person_id') && !empty($request->input('person_id'))) {
                $pid = $request->input('person_id');
                if ($id === 'cultural-parade-ledger') {
                    $participantsFieldId = DB::table('ledger_fields')->where('ledger_id', 'cultural-parade-ledger')->where('key', 'participants')->value('id');
                    if ($participantsFieldId) {
                        $query->where(function($q) use ($pid, $participantsFieldId) {
                            $q->where('ledger_entries.person_id', $pid)
                              ->orWhereRaw("EXISTS (SELECT 1 FROM ledger_entry_values v WHERE v.entry_id = ledger_entries.id AND v.field_id = {$participantsFieldId} AND (JSON_CONTAINS(v.value_json, '{\"value\": ".(int)$pid."}') OR JSON_CONTAINS(v.value_json, '{\"value\": \"".$pid."\"}')))");
                        });
                    } else {
                        $query->where('ledger_entries.person_id', $pid);
                    }
                } else {
                    $query->where('ledger_entries.person_id', $pid);
                }
            }

            // Apply dynamic field filters (Using subqueries for WHERE to avoid alias issues in DataTables count)
            if ($request->has('field_filters')) {
                $fieldFilters = $request->input('field_filters');
                if (is_string($fieldFilters)) $fieldFilters = json_decode($fieldFilters, true);

                if (is_array($fieldFilters)) {
                    foreach ($fieldFilters as $fieldKey => $value) {
                        if ($value === null || $value === '') continue;
                        $field = $ledger->fields->where('key', $fieldKey)->first();
                        if (!$field) continue;

                        $valCol = match (strtolower((string)$field->type)) {
                            'number', 'currency', 'float', 'integer' => 'value_number',
                            'date' => 'value_date',
                            'boolean' => 'value_boolean',
                            default => 'value_string',
                        };

                        $subQuery = "(SELECT {$valCol} FROM ledger_entry_values WHERE entry_id = ledger_entries.id AND field_id = {$field->id} LIMIT 1)";

                        if ($value === 'IS_EMPTY') {
                            if ($valCol === 'value_string') {
                                $query->whereRaw("({$subQuery} IS NULL OR {$subQuery} = '')");
                            } else {
                                $query->whereRaw("({$subQuery} IS NULL)");
                            }
                        } elseif ($value === 'IS_NOT_EMPTY') {
                            if ($valCol === 'value_string') {
                                $query->whereRaw("({$subQuery} IS NOT NULL AND {$subQuery} != '')");
                            } else {
                                $query->whereRaw("({$subQuery} IS NOT NULL)");
                            }
                        } else {
                            if (in_array($field->type, ['string', 'text', 'select'])) {
                                \App\Helpers\ArabicHelper::wrapSearchQuery($query, DB::raw($subQuery), $value);
                            } elseif (in_array($field->type, ['date', 'datetime']) && is_string($value)) {
                                $query->whereRaw("{$subQuery} LIKE ?", [$value . '%']);
                            } else {
                                $query->whereRaw("{$subQuery} = ?", [$value]);
                            }
                        }
                    }
                }
            }

            // Search Logic - Using flattened columns and joins
            $searchTerm = $request->input('q') ?? $request->input('search.value');
            if (is_array($searchTerm)) $searchTerm = $searchTerm['value'] ?? null;

            if (!empty($searchTerm)) {
                $query->where(function($q) use ($searchTerm, $ledger) {
                    $q->where('ledger_entries.serial_number', 'LIKE', "%{$searchTerm}%")
                      ->orWhere('personnel.name', 'LIKE', "%{$searchTerm}%")
                      ->orWhere('personnel.police_number', 'LIKE', "%{$searchTerm}%");
                    
                    // Search dynamic string fields via subqueries
                    foreach ($ledger->fields as $field) {
                        if (in_array($field->type, ['string', 'text', 'select'])) {
                            $sub = "(SELECT value_string FROM ledger_entry_values WHERE entry_id = ledger_entries.id AND field_id = {$field->id} LIMIT 1)";
                            $q->orWhereRaw("{$sub} LIKE ?", ["%{$searchTerm}%"]);
                        }
                    }
                });
            }

            $dataTable = DataTables::of($query)
                ->addIndexColumn()
                ->addColumn('serialNumber', fn($entry) => $entry->serial_number)
                ->addColumn('notes', fn($entry) => $entry->notes)
                ->addColumn('personId', fn($entry) => $entry->person_id)
                ->addColumn('person_name_full', fn($entry) => $entry->person_name ? ($entry->person_rank_title . ' / ' . $entry->person_name) : '-')
                ->addColumn('person_department_name', fn($entry) => $entry->person_department_name ?? '-')
                ->addColumn('person_sub_department_name', fn($entry) => $entry->person_sub_department_name ?? '-')
                ->order(function ($query) use ($request, $ledger) {
                    if ($request->has('order')) {
                        $order = $request->input('order')[0];
                        $columnIndex = $order['column'];
                        $direction = $order['dir'];
                        $columnName = $request->input('columns')[$columnIndex]['data'];

                        if ($columnName === 'serialNumber') $query->orderBy('ledger_entries.serial_number', $direction);
                        elseif ($columnName === 'person_name_full') $query->orderBy('personnel.name', $direction);
                        elseif ($columnName === 'person_department_name') $query->orderBy('departments.name', $direction);
                        elseif ($columnName === 'person_sub_department_name') $query->orderBy('sub_departments.name', $direction);
                        elseif ($columnName === 'personId') $query->orderBy('ledger_entries.person_id', $direction);
                        elseif ($columnName === 'id') $query->orderBy('ledger_entries.id', $direction);
                        elseif ($ledger->fields->where('key', $columnName)->first()) $query->orderBy("f_{$columnName}", $direction);
                    } else {
                        $query->orderBy('ledger_entries.serial_number', 'asc');
                    }
                });

            // Map all field columns to the pre-selected aliases
            foreach ($ledger->fields as $field) {
                if ($field->key === 'serialNumber') continue;
                $dataTable->addColumn($field->key, function($entry) use ($field) {
                    $alias = "f_{$field->key}";
                    $val = $entry->{$alias};
                    
                    if (in_array($field->type, ['multi-select', 'personnel-multi-select'])) {
                        return is_string($val) ? json_decode($val, true) : $val;
                    }
                    if ($field->type === 'select' && $field->options && is_array($field->options)) {
                        foreach ($field->options as $opt) {
                            if (is_array($opt) && isset($opt['value']) && (string)$opt['value'] === (string)$val) return $opt['label'] ?? $val;
                        }
                    }
                    return $val;
                });
            }

            return $dataTable->rawColumns(['action'])->make(true);

        } catch (\Exception $e) {
            \Log::error($e);
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    public function getEntry($id, $entryId)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $entry = LedgerEntry::where('ledger_id', $id)
                ->where('id', $entryId)
                ->with(['person', 'values.field'])
                ->firstOrFail();

            // Format the entry data for the frontend
            $formattedEntry = [
                'id' => $entry->id,
                'serialNumber' => $entry->serial_number,
                'personId' => $entry->person_id,
                'person' => $entry->person,
                'createdAt' => $entry->created_at,
                'notes' => $entry->notes,
                'values' => [],
            ];

            // Map values to field keys
            foreach ($ledger->fields as $field) {
                $value = $entry->values->firstWhere('field_id', $field->id);
                if ($value) {
                    $formattedEntry['values'][] = [
                        'field_id' => $field->id,
                        'field_key' => $field->key,
                        'value' => $this->getFieldValue($value, $field),
                    ];
                    // Also add key-value pairs for easier access
                    $formattedEntry[$field->key] = $this->getFieldValue($value, $field);
                }
            }

            return response()->json($formattedEntry);
        } catch (\Exception $e) {
            \Log::error($e);
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب بيانات القيد: ' . $e->getMessage(),
            ], 404);
        }
    }

    private function getFieldValue($value, $field)
    {
        $type = $field->type;
        switch ($type) {
            case 'number':
                return $value->value_number !== null ? (float)$value->value_number : ($value->value_string ?: null);
            case 'date':
                return $value->value_date ? $value->value_date->format('Y-m-d') : ($value->value_string ?: null);
            case 'datetime':
                return $value->value_string;
            case 'boolean':
                return (bool)$value->value_boolean;
            case 'select':
                $val = $value->value_string;
                if ($field->options && is_array($field->options)) {
                    foreach ($field->options as $option) {
                        if (is_array($option) && isset($option['value']) && (string)$option['value'] === (string)$val) {
                            return $option['label'] ?? $val;
                        }
                    }
                }
                return $val;
            case 'multi-select':
            case 'personnel-multi-select':
                return $value->value_json ? $value->value_json : ($value->value_string ?: '');
            default:
                return $value->value_string;
        }
    }

    public function storeEntry(Request $request, $id)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            $data = $request->all();

            // Always auto-generate serial number for new entries (ignore frontend value)
            $lastSerialNumber = LedgerEntry::where('ledger_id', $id)->max('serial_number');
            $serialNumber = ($lastSerialNumber ?? 0) + 1;

            // Create the ledger entry
            $entry = LedgerEntry::create([
                'ledger_id' => $id,
                'person_id' => $data['personId'] ?? null,
                'serial_number' => $serialNumber,
                'notes' => $data['notes'] ?? null,
            ]);

            // Create a map of field keys to field IDs
            $fieldMap = $ledger->fields->keyBy('key')->toArray();

            // Auto-populate workUnit from person data if not provided by frontend
            if (isset($fieldMap['workUnit']) && empty($data['workUnit']) && !empty($data['personId'])) {
                $person = \App\Models\Personnel::with(['subDepartment', 'department'])->find($data['personId']);
                if ($person) {
                    $data['workUnit'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                }
            }

            // Store each field value
            foreach ($data as $key => $value) {
                if ($key !== 'serialNumber' && $key !== 'entryId' && $key !== 'createdAt' && isset($fieldMap[$key])) {
                    $field = $fieldMap[$key];
                    $entryValue = [
                        'entry_id' => $entry->id,
                        'field_id' => $field['id'],
                    ];

                    // Store value in appropriate column based on field type
                    switch ($field['type']) {
                        case 'number':
                            $entryValue['value_number'] = $value ? (float)$value : null;
                            break;
                        case 'date':
                            $entryValue['value_date'] = $value ? $value : null;
                            break;
                        case 'boolean':
                            $entryValue['value_boolean'] = ($value !== null && $value !== '') ? filter_var($value, FILTER_VALIDATE_BOOLEAN) : null;
                            break;
                        case 'multi-select':
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                            break;
                        default:
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                    }

                    LedgerEntryValue::create($entryValue);
                }
            }

            $entry->load('person', 'values.field');
            
            // Create reminder if requested
            $this->createReminderFromRequest($request, $entry, $entry->person_id, "قيد جديد: {$ledger->name}", "تنبيه متابعة للقيد رقم {$entry->serial_number} في {$ledger->name}");

            // Manual Activity Log
            $attributes = $entry->attributesToArray();
            $ledgerValues = $entry->getFormattedValues();
            $finalAttributes = array_merge($attributes, $ledgerValues);
            
            activity()
               ->performedOn($entry)
               ->causedBy(auth()->user())
               ->withProperties(['attributes' => $finalAttributes])
               ->log('created');

            event(new LedgerEntryCreated($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم حفظ القيد بنجاح',
                'entry' => $entry,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حفظ القيد: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function updateEntry(Request $request, $id, $entryIndex)
    {
        try {
            $ledger = LedgerDefinition::with('fields')->findOrFail($id);
            
            // Get the entry by ID (entryIndex is the entry ID)
            $entry = LedgerEntry::findOrFail($entryIndex);
            
            if ($entry->ledger_id !== $id) {
                return response()->json([
                    'success' => false,
                    'message' => 'القيد غير موجود في هذا الدفتر',
                ], 404);
            }

            $data = $request->all();

            // Update serial number and person_id if provided
            $updateData = [];
            if (isset($data['serialNumber'])) {
                $updateData['serial_number'] = $data['serialNumber'];
            }
            if (array_key_exists('personId', $data)) {
                $updateData['person_id'] = $data['personId'];
            }
            if (array_key_exists('notes', $data)) {
                $updateData['notes'] = $data['notes'];
            }
            if (!empty($updateData)) {
                $entry->update($updateData);
            }

            // Create a map of field keys to field IDs
            $fieldMap = $ledger->fields->keyBy('key')->toArray();

            // Auto-populate workUnit from person data if not provided by frontend
            if (isset($fieldMap['workUnit']) && empty($data['workUnit']) && !empty($data['personId'])) {
                $person = \App\Models\Personnel::with(['subDepartment', 'department'])->find($data['personId']);
                if ($person) {
                    $data['workUnit'] = $person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work ?? '';
                }
            }

            // Delete existing values and create new ones
            LedgerEntryValue::where('entry_id', $entry->id)->delete();

            foreach ($data as $key => $value) {
                if ($key !== 'serialNumber' && $key !== 'entryId' && $key !== 'createdAt' && isset($fieldMap[$key])) {
                    $field = $fieldMap[$key];
                    $entryValue = [
                        'entry_id' => $entry->id,
                        'field_id' => $field['id'],
                    ];

                    // Store value in appropriate column based on field type
                    switch ($field['type']) {
                        case 'number':
                            $entryValue['value_number'] = $value ? (float)$value : null;
                            break;
                        case 'date':
                            $entryValue['value_date'] = $value ? $value : null;
                            break;
                        case 'boolean':
                            $entryValue['value_boolean'] = ($value !== null && $value !== '') ? filter_var($value, FILTER_VALIDATE_BOOLEAN) : null;
                            break;
                        case 'multi-select':
                        case 'personnel-multi-select':
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                            break;
                        default:
                            if (is_array($value)) {
                                $entryValue['value_json'] = $value;
                            } else {
                                $entryValue['value_string'] = $value ?? '';
                            }
                    }

                    LedgerEntryValue::create($entryValue);
                }
            }

            $entry->load('person');

            // Create reminder if requested
            $this->createReminderFromRequest($request, $entry, $entry->person_id, "تحديث قيد: {$ledger->name}", "تنبيه متابعة تحديث القيد رقم {$entry->serial_number} في {$ledger->name}");

            event(new LedgerEntryUpdated($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث القيد بنجاح',
                'entry' => $entry,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث القيد: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function deleteEntry(Request $request, $id, $entryIndex)
    {
        try {
            $ledger = LedgerDefinition::findOrFail($id);
            $entry = LedgerEntry::findOrFail($entryIndex);

            if ($entry->ledger_id !== $id) {
                return response()->json([
                    'success' => false,
                    'message' => 'القيد غير موجود في هذا الدفتر',
                ], 404);
            }
            $entry->load('person');
            
            $personId = $entry->person_id;
            
            // Delete entry and its values (cascade delete handled by migration)
            $entry->delete();

            // If this is the promotions-ledger, update personnel.last_promotion_date
            // with the previous promotion date (or null if none)
            if ($id === 'promotions-ledger' && $personId) {
                $promotionDateField = LedgerField::where('ledger_id', 'promotions-ledger')
                    ->where('key', 'promotion_date')
                    ->first();

                $previousDate = null;
                if ($promotionDateField) {
                    $previousDate = LedgerEntryValue::select('value_date')
                        ->join('ledger_entries', 'ledger_entry_values.entry_id', '=', 'ledger_entries.id')
                        ->where('ledger_entries.ledger_id', 'promotions-ledger')
                        ->where('ledger_entries.person_id', $personId)
                        ->where('ledger_entry_values.field_id', $promotionDateField->id)
                        ->whereNotNull('value_date')
                        ->orderBy('value_date', 'desc')
                        ->value('value_date');
                }

                Personnel::where('id', $personId)->update([
                    'last_promotion_date' => $previousDate,
                ]);
            }

            event(new LedgerEntryDeleted($entry, $ledger, auth()->user()));

            return response()->json([
                'success' => true,
                'message' => 'تم حذف القيد بنجاح',
                'last_promotion_date' => $previousDate ?? null,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف القيد: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportFields($id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger_id' => $ledger->id,
                'ledger_name' => $ledger->name,
                'fields' => $ledger->fields->map(function($field) {
                    return [
                        'id' => $field->id,
                        'key' => $field->key,
                        'label' => $field->label,
                        'type' => $field->type,
                        'sort_order' => $field->sort_order,
                        'required' => (bool)$field->required,
                        'options' => $field->options,
                    ];
                }),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير الحقول: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportEntries($id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }, 'entries' => function($q) {
                $q->with('values');
            }])->findOrFail($id);

            $data = $ledger->entries->map(function($entry) use ($ledger) {
                $row = [
                    'id' => $entry->id,
                    'serial_number' => $entry->serial_number,
                    'person_id' => $entry->person_id,
                    'notes' => $entry->notes,
                ];

                foreach ($ledger->fields as $field) {
                    $value = $entry->values->firstWhere('field_id', $field->id);
                    $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                }

                return $row;
            });

            return response()->json([
                'success' => true,
                'ledger_id' => $ledger->id,
                'ledger_name' => $ledger->name,
                'entries' => $data,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير البيانات: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportFullJson($id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }, 'entries' => function($q) {
                $q->with('values');
            }])->findOrFail($id);

            $fields = $ledger->fields->map(function($field) {
                return [
                    'key' => $field->key,
                    'label' => $field->label,
                    'type' => $field->type,
                    'sort_order' => $field->sort_order,
                    'required' => (bool)$field->required,
                ];
            });

            $entries = $ledger->entries->map(function($entry) use ($ledger) {
                $row = [
                    'serial_number' => $entry->serial_number,
                    'notes' => $entry->notes,
                ];

                foreach ($ledger->fields as $field) {
                    $value = $entry->values->firstWhere('field_id', $field->id);
                    $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                }

                return $row;
            });

            $exportData = [
                'ledger' => [
                    'id' => $ledger->id,
                    'name' => $ledger->name,
                    'category' => $ledger->category,
                    'description' => $ledger->description,
                ],
                'fields' => $fields,
                'entries' => $entries,
            ];

            $fileName = "ledger_{$ledger->id}_export_" . now()->format('Y-m-d_H-i') . ".json";

            return response()->streamDownload(function() use ($exportData) {
                echo json_encode($exportData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            }, $fileName, [
                'Content-Type' => 'application/json',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير الملف: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function exportAllLedgers()
    {
        try {
            $ledgers = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }, 'entries' => function($q) {
                $q->with('values');
            }])->get();

            $exportData = $ledgers->map(function($ledger) {
                $fields = $ledger->fields->map(function($field) {
                    return [
                        'key' => $field->key,
                        'label' => $field->label,
                        'type' => $field->type,
                        'sort_order' => $field->sort_order,
                        'required' => (bool)$field->required,
                    ];
                });

                $entries = $ledger->entries->map(function($entry) use ($ledger) {
                    $row = [
                        'serial_number' => $entry->serial_number,
                        'notes' => $entry->notes,
                    ];

                    foreach ($ledger->fields as $field) {
                        $value = $entry->values->firstWhere('field_id', $field->id);
                        $row[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                    }

                    return $row;
                });

                return [
                    'ledger' => [
                        'id' => $ledger->id,
                        'name' => $ledger->name,
                        'category' => $ledger->category,
                        'description' => $ledger->description,
                    ],
                    'fields' => $fields,
                    'entries' => $entries,
                ];
            });

            $fileName = "all_ledgers_export_" . now()->format('Y-m-d_H-i') . ".json";

            return response()->streamDownload(function() use ($exportData) {
                echo json_encode(['ledgers' => $exportData], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
            }, $fileName, [
                'Content-Type' => 'application/json',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تصدير جميع الدفاتر: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getLedgerDefinition($id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger' => $ledger
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب بيانات الدفتر: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getDefinition($id)
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail($id);

            return response()->json([
                'success' => true,
                'ledger' => $ledger
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }
    
    public function alimonyReport()
    {
        $ledger = LedgerDefinition::with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }])->findOrFail('alimony-ledger');

        return Inertia::render('dashboard/ledgers/AlimonyReport', [
            'ledger' => $ledger,
        ]);
    }

    public function alimonyReportData()
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail('alimony-ledger');

            // Get all persons who have entries in alimony-ledger
            $personIds = LedgerEntry::where('ledger_id', 'alimony-ledger')
                ->whereNotNull('person_id')
                ->distinct()
                ->pluck('person_id');

            $personnel = Personnel::whereIn('id', $personIds)
                ->with(['rank', 'subDepartment'])
                ->get()
                ->map(function ($person) use ($ledger) {
                    $entries = LedgerEntry::where('ledger_id', 'alimony-ledger')
                        ->where('person_id', $person->id)
                        ->with('values.field')
                        ->orderBy('serial_number')
                        ->get();

                    $formattedEntries = $entries->map(function ($entry) use ($ledger) {
                        $data = [
                            'id' => $entry->id,
                            'serialNumber' => $entry->serial_number,
                            'notes' => $entry->notes,
                            'created_at' => $entry->created_at?->format('Y-m-d'),
                        ];
                        foreach ($ledger->fields as $field) {
                            $value = $entry->values->firstWhere('field_id', $field->id);
                            $val = $value ? $this->getFieldValue($value, $field) : null;
                            
                            // Don't overwrite basic info if already set and the value is null
                            if ($val !== null || !isset($data[$field->key])) {
                                $data[$field->key] = $val;
                            }
                        }
                        return $data;
                    });

                    return [
                        'id' => $person->id,
                        'name' => $person->name,
                        'police_number' => $person->police_number,
                        'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                        'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->name] : null,
                        'entries_count' => $entries->count(),
                        'entries' => $formattedEntries,
                    ];
                });

            return response()->json([
                'personnel' => $personnel,
                'fields' => $ledger->fields,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function diseaseReportingReport()
    {
        $ledger = LedgerDefinition::with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }])->findOrFail('disease-reporting-ledger');

        return Inertia::render('dashboard/ledgers/DiseaseReportingReport', [
            'ledger' => $ledger,
        ]);
    }

    public function diseaseReportingReportData()
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail('disease-reporting-ledger');

            // Get all persons who have entries in disease-reporting-ledger
            $personIds = LedgerEntry::where('ledger_id', 'disease-reporting-ledger')
                ->whereNotNull('person_id')
                ->distinct()
                ->pluck('person_id');

            $personnel = Personnel::whereIn('id', $personIds)
                ->with(['rank', 'subDepartment'])
                ->get()
                ->map(function ($person) use ($ledger) {
                    $entries = LedgerEntry::where('ledger_id', 'disease-reporting-ledger')
                        ->where('person_id', $person->id)
                        ->with('values.field')
                        ->orderBy('id', 'desc') // Latest first as requested
                        ->get();

                    $formattedEntries = $entries->map(function ($entry) use ($ledger) {
                        $data = [
                            'id' => $entry->id,
                            'serialNumber' => $entry->serial_number,
                            'notes' => $entry->notes,
                            'created_at' => $entry->created_at?->format('Y-m-d'),
                        ];
                        foreach ($ledger->fields as $field) {
                            $value = $entry->values->firstWhere('field_id', $field->id);
                            $val = $value ? $this->getFieldValue($value, $field) : null;
                            if ($val !== null || !isset($data[$field->key])) {
                                $data[$field->key] = $val;
                            }
                        }
                        return $data;
                    });

                    // The latest entry (index 0) will be used for display
                    $latestEntry = $formattedEntries->first();

                    return array_merge($latestEntry, [
                        'person_id_real' => $person->id,
                        'name' => $person->name,
                        'police_number' => $person->police_number,
                        'rank' => $person->rank ? ['title' => $person->rank->title] : null,
                        'sub_department' => $person->subDepartment ? ['name' => $person->subDepartment->name] : null,
                        'entries_count' => $entries->count(),
                        'all_entries' => $formattedEntries,
                        'latest_entry_id' => $latestEntry['id'] ?? null,
                    ]);
                });

            return response()->json([
                'personnel' => $personnel,
                'fields' => $ledger->fields,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function medicalActiveReport()
    {
        $ledger = LedgerDefinition::with(['fields' => function($q) {
            $q->orderBy('sort_order');
        }])->findOrFail('medical-decisions-ledger');

        return Inertia::render('dashboard/ledgers/MedicalActiveReport', [
            'ledger' => $ledger,
        ]);
    }

    public function medicalActiveReportData()
    {
        try {
            $ledger = LedgerDefinition::with(['fields' => function($q) {
                $q->orderBy('sort_order');
            }])->findOrFail('medical-decisions-ledger');

            $renewalField = $ledger->fields->where('key', 'renewalDate')->first();
            $today = date('Y-m-d');

            // Get the latest entry ID for each person in this ledger
            $latestEntryIds = \App\Models\LedgerEntry::where('ledger_id', 'medical-decisions-ledger')
                ->whereNotNull('person_id')
                ->select(\DB::raw('MAX(id) as max_id'))
                ->groupBy('person_id')
                ->pluck('max_id');

            $query = \App\Models\LedgerEntry::whereIn('id', $latestEntryIds)
                ->with(['person.rank', 'person.subDepartment', 'values.field']);

            // Filter for active only: renewalDate >= today OR renewalDate is NULL
            if ($renewalField) {
                $query->whereRaw("NOT EXISTS (
                    SELECT 1 FROM ledger_entry_values v 
                    WHERE v.entry_id = ledger_entries.id 
                    AND v.field_id = {$renewalField->id} 
                    AND v.value_date < '{$today}' 
                    AND v.value_date IS NOT NULL
                )");
            }

            $entries = $query->get()->map(function($entry) use ($ledger, $today) {
                $data = [
                    'id' => $entry->id,
                    'person_id' => $entry->person_id,
                    'person_name' => $entry->person?->name,
                    'person_police_number' => $entry->person?->police_number,
                    'person_rank' => $entry->person?->rank?->title,
                    'person_sub_dept' => $entry->person?->subDepartment?->name,
                    'serialNumber' => $entry->serial_number,
                ];

                foreach ($ledger->fields as $field) {
                    $value = $entry->values->firstWhere('field_id', $field->id);
                    $data[$field->key] = $value ? $this->getFieldValue($value, $field) : null;
                }

                // Fallback for legacy DB schema: use announcementDate if lastDecisionDate is missing
                if (empty($data['lastDecisionDate']) && !empty($data['announcementDate'])) {
                    $data['lastDecisionDate'] = $data['announcementDate'];
                }
                
                // Fallback for legacy DB schema: default duration to 6 months
                if (empty($data['decisionDuration'])) {
                    $data['decisionDuration'] = 6;
                }

                // Auto-calculate renewalDate if renewalDate is null/empty but we have lastDecisionDate and duration
                if (empty($data['renewalDate']) && !empty($data['lastDecisionDate']) && !empty($data['decisionDuration'])) {
                    try {
                        $startDate = new \DateTime($data['lastDecisionDate']);
                        $duration = (int)$data['decisionDuration'];
                        $startDate->modify("+{$duration} months");
                        $data['renewalDate'] = $startDate->format('d-m-Y');
                        $data['lastDecisionDate'] = $startDate->format('d-m-Y');
                    } catch (\Exception $e) {
                        // Keep as null if calculation fails
                    }
                }

                return $data;
            });

            // Re-filter for active only after calculation (if not already handled)
            $entries = $entries->filter(function($item) use ($today) {
                if (empty($item['renewalDate'])) return true; // Still active if no renewal date set
                return $item['renewalDate'] >= $today;
            })->values();

            return response()->json([
                'success' => true,
                'data' => $entries,
                'fields' => $ledger->fields
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
