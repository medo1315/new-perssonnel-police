<?php

namespace App\Http\Controllers;

use App\Models\Personnel;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Rank;
use App\Models\Department;
use App\Models\SubDepartment;
use App\Models\Governate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;

class DataImportController extends Controller
{
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv',
            'target' => 'required|string|in:personnel,ledger',
            'ledger_id' => 'required_if:target,ledger|string|nullable',
        ]);

        $file = $request->file('file');
        $target = $request->input('target');
        $ledgerId = $request->input('ledger_id');

        try {
            $spreadsheet = IOFactory::load($file->getRealPath());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            if (empty($rows)) {
                return response()->json(['success' => false, 'message' => 'الملف فارغ']);
            }

            // Find header row (first row that contains "اسم" or "شرطه")
            $headerRowIndex = -1;
            foreach ($rows as $index => $row) {
                if (empty(array_filter($row)))
                    continue;
                $rowStr = implode('', array_map(fn($v) => $this->normalizeString((string) $v), $row));
                if (str_contains($rowStr, 'اسم') || str_contains($rowStr, 'شرطه')) {
                    $headerRowIndex = $index;
                    break;
                }
            }

            if ($headerRowIndex === -1) {
                $headers = array_shift($rows);
            } else {
                $headers = $rows[$headerRowIndex];
                $rows = array_slice($rows, $headerRowIndex + 1);
            }

            if ($target === 'personnel') {
                return $this->importPersonnel($headers, $rows);
            } else {
                return $this->importLedger($ledgerId, $headers, $rows);
            }

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'خطأ في معالجة الملف: ' . $e->getMessage()]);
        }
    }

    private function importPersonnel($headers, $rows)
    {
        $count = 0;
        $skipped = [];

        // Identify which column corresponds to which field
        $fieldMap = [];
        foreach ($headers as $i => $header) {
            $h = $this->normalizeString($header);
            if (str_contains($h, 'اسم'))
                $fieldMap['name'] = $i;
            elseif (str_contains($h, 'شرطه') || str_contains($h, 'عسكري'))
                $fieldMap['police_number'] = $i;
            elseif (str_contains($h, 'قومي'))
                $fieldMap['national_id'] = $i;
            elseif (str_contains($h, 'ميلاد'))
                $fieldMap['birth_date'] = $i;
            elseif (str_contains($h, 'تعيين'))
                $fieldMap['hire_date'] = $i;
            elseif (str_contains($h, 'درجه') || str_contains($h, 'رتبه'))
                $fieldMap['rank_id'] = $i;
            elseif (str_contains($h, 'جههالعمل') || str_contains($h, 'الجهه'))
                $fieldMap['department_id'] = $i;
            elseif (str_contains($h, 'اداره'))
                $fieldMap['sub_department_id'] = $i;
            elseif (str_contains($h, 'محافظه'))
                $fieldMap['governorate_id'] = $i;
            elseif (str_contains($h, 'هاتف') || str_contains($h, 'تليفون'))
                $fieldMap['phone1'] = $i;
            elseif (str_contains($h, 'عنوان'))
                $fieldMap['detailed_address'] = $i;
        }

        DB::beginTransaction();
        try {
            foreach ($rows as $index => $row) {
                if (empty(array_filter($row)))
                    continue;

                $data = [];
                $rowId = "صف رقم " . ($index + 2);

                // Check for required name
                if (!isset($fieldMap['name']) || empty(trim((string) ($row[$fieldMap['name']] ?? '')))) {
                    $skipped[] = ['id' => $rowId, 'reason' => 'الاسم مفقود في هذا السطر'];
                    continue;
                }
                $data['name'] = trim((string) $row[$fieldMap['name']]);

                // Check for required police number
                if (!isset($fieldMap['police_number']) || empty(trim((string) ($row[$fieldMap['police_number']] ?? '')))) {
                    $skipped[] = ['id' => $data['name'], 'reason' => 'رقم الشرطة مفقود'];
                    continue;
                }
                $data['police_number'] = trim((string) $row[$fieldMap['police_number']]);

                // Check if already exists
                if (Personnel::where('police_number', $data['police_number'])->exists()) {
                    $skipped[] = ['id' => $data['name'], 'reason' => "رقم الشرطة ({$data['police_number']}) مسجل مسبقاً"];
                    continue;
                }

                // Handle other fields
                foreach ($fieldMap as $field => $i) {
                    if (in_array($field, ['name', 'police_number']))
                        continue;

                    $value = trim((string) ($row[$i] ?? ''));
                    if (empty($value))
                        continue;

                    if (in_array($field, ['birth_date', 'hire_date'])) {
                        $data[$field] = $this->parseDate($value);
                    } elseif ($field === 'rank_id') {
                        $rank = Rank::where('title', 'like', "%$value%")->first();
                        $data[$field] = $rank ? $rank->id : null;
                    } elseif ($field === 'department_id' || $field === 'sub_department_id') {
                        // Smart matching for department/sub-department
                        // Check sub-department first as it's more specific
                        $subDept = SubDepartment::where('name', 'like', "%$value%")->first();
                        if ($subDept) {
                            $data['sub_department_id'] = $subDept->id;
                            $data['department_id'] = $subDept->department_id;
                        } else {
                            // If not found in sub-depts, check departments
                            $dept = Department::where('name', 'like', "%$value%")->first();
                            if ($dept) {
                                $data['department_id'] = $dept->id;
                            }
                        }
                    } elseif ($field === 'governorate_id') {
                        $gov = Governate::where('governate_name', 'like', "%$value%")->first();
                        $data[$field] = $gov ? $gov->id : null;
                    } else {
                        $data[$field] = $value;
                    }
                }

                // Default Rank if missing (crucial if column is not nullable)
                if (empty($data['rank_id'])) {
                    $data['rank_id'] = Rank::orderBy('order')->first()?->id;
                }

                // Default Department if missing
                if (empty($data['department_id'])) {
                    $data['department_id'] = Department::where('default', true)->first()?->id ?: Department::first()?->id;
                }

                // Default Dates if missing
                if (empty($data['birth_date']))
                    $data['birth_date'] = '1980-01-01';
                if (empty($data['hire_date']))
                    $data['hire_date'] = '2000-01-01';
                if (empty($data['national_id']))
                    $data['national_id'] = '00000000000000' . $index;

                Personnel::create($data);
                $count++;
            }
            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تم استيراد $count من الأفراد بنجاح",
                'not_found' => $skipped
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'حدث خطأ أثناء الاستيراد: ' . $e->getMessage()]);
        }
    }

    private function importLedger($ledgerId, $headers, $rows)
    {
        $ledger = LedgerDefinition::with('fields')->findOrFail($ledgerId);
        $fields = $ledger->fields;
        $count = 0;
        $skipped = [];

        $nextSerial = LedgerEntry::where('ledger_id', $ledgerId)->max('serial_number') ?? 0;

        DB::beginTransaction();
        try {
            foreach ($rows as $index => $row) {
                if (empty(array_filter($row)))
                    continue;

                $person = null;
                $personName = null;
                $policeNumber = null;

                foreach ($headers as $i => $header) {
                    $h = $this->normalizeString($header);
                    if ($h === 'الاسم' || $h === 'اسم')
                        $personName = trim((string) ($row[$i] ?? ''));
                    if ($h === 'رقم الشرطه' || $h === 'عسكري' || $h === 'رقم العسكري')
                        $policeNumber = trim((string) ($row[$i] ?? ''));
                }

                if ($policeNumber) {
                    $person = Personnel::where('police_number', $policeNumber)->first();
                }
                if (!$person && $personName) {
                    $person = Personnel::where('name', 'like', "%$personName%")->first();
                }

                if (!$person) {
                    $skipped[] = ['id' => $personName ?: ($policeNumber ?: "صف رقم " . ($index + 2)), 'reason' => 'هذا الشخص غير مسجل في قاعدة البيانات'];
                    continue;
                }

                $nextSerial++;
                $entry = LedgerEntry::create([
                    'ledger_id' => $ledgerId,
                    'person_id' => $person->id,
                    'serial_number' => $nextSerial,
                    'is_archived' => false,
                ]);

                $usedHeaderIndexes = [];

                foreach ($fields as $field) {
                    $value = null;
                    $normalizedLabel = $this->normalizeString($field->label);
                    $normalizedKey = $this->normalizeString($field->key);

                    if ($normalizedLabel === 'م') {
                        $value = $nextSerial;
                    } else {
                        foreach ($headers as $i => $header) {
                            if (in_array($i, $usedHeaderIndexes))
                                continue;
                            $normalizedHeader = $this->normalizeString($header);
                            if ($normalizedHeader === $normalizedLabel || $normalizedHeader === $normalizedKey || str_contains($normalizedHeader, $normalizedLabel)) {
                                $value = $row[$i] ?? null;
                                $usedHeaderIndexes[] = $i;
                                break;
                            }
                        }

                        if ($value === null || trim((string) $value) === '' || trim((string) $value) === '-') {
                            if ($normalizedLabel === 'الاسم' || str_contains($normalizedLabel, 'اسم')) {
                                $value = $person->name;
                            } elseif ($normalizedLabel === 'رقمالشرطه' || str_contains($normalizedLabel, 'شرطه')) {
                                $value = $person->police_number;
                            } elseif ($normalizedLabel === 'الدرجه' || $normalizedLabel === 'الرتبه') {
                                $value = $person->rank?->title;
                            } elseif ($normalizedLabel === 'جههالعمل' || $normalizedLabel === 'الجهه') {
                                $value = $person->subDepartment?->name ?: $person->department?->name;
                            } elseif ($normalizedLabel === 'الاداره') {
                                $value = $person->subDepartment?->name;
                            } elseif ($normalizedLabel === 'المحافظه') {
                                $value = $person->governorate?->governate_name;
                            } elseif ($normalizedLabel === 'الرقم القومي') {
                                $value = $person->national_id;
                            }
                        }
                    }

                    if ($value !== null) {
                        $valData = [
                            'entry_id' => $entry->id,
                            'field_id' => $field->id,
                        ];

                        switch ($field->type) {
                            case 'number':
                                $valData['value_number'] = (float) $value;
                                break;
                            case 'date':
                                $valData['value_date'] = $this->parseDate($value);
                                break;
                            case 'boolean':
                                $valData['value_boolean'] = in_array(strtolower((string) $value), ['true', '1', 'نعم', 'yes', 'صح']);
                                break;
                            case 'json':
                                $valData['value_json'] = is_string($value) ? json_decode($value, true) : $value;
                                break;
                            default:
                                $valData['value_string'] = (string) $value;
                        }

                        LedgerEntryValue::create($valData);
                    }
                }
                $count++;
            }
            DB::commit();
            return response()->json([
                'success' => true,
                'message' => "تم استيراد $count مدخلات في سجل {$ledger->name} بنجاح",
                'not_found' => $skipped
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'حدث خطأ أثناء الاستيراد: ' . $e->getMessage()]);
        }
    }

    private function normalizeString($str)
    {
        if (!$str)
            return '';
        $str = (string) $str;
        $str = trim($str);
        $str = str_replace('ـ', '', $str);
        $str = str_replace(['أ', 'إ', 'آ'], 'ا', $str);
        $str = str_replace('ة', 'ه', $str);
        $str = str_replace(['ى', 'ئ'], 'ي', $str);
        $str = str_replace(' ', '', $str);
        return mb_strtolower($str);
    }

    private function parseDate($value)
    {
        if (!$value)
            return null;

        // If it's a numeric value from Excel (serial date)
        if (is_numeric($value)) {
            return \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($value)->format('Y-m-d');
        }

        try {
            return \Carbon\Carbon::parse($value)->format('Y-m-d');
        } catch (\Exception $e) {
            return null;
        }
    }
}
