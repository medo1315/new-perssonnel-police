<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Personnel;
use App\Models\LedgerDefinition;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class IncentiveBonusesExcelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $filePath = base_path('كشف العلاوات التشجيعية قوة الإدارة - جديد سيستم.xlsx');

        if (!file_exists($filePath)) {
            $this->command->error("Excel file not found at: $filePath");
            return;
        }

        $this->command->info("Reading Excel file...");
        try {
            $spreadsheet = IOFactory::load($filePath);
            $worksheet = $spreadsheet->getActiveSheet();
            $highestRow = $worksheet->getHighestRow();
        } catch (\Exception $e) {
            $this->command->error("Could not read excel: " . $e->getMessage());
            return;
        }

        $ledgerId = 'incentive-bonuses-ledger';
        $ledger = LedgerDefinition::with('fields')->find($ledgerId);

        if (!$ledger) {
            $this->command->error("Ledger definition not found: $ledgerId");
            return;
        }

        $fieldMap = $ledger->fields->keyBy('key');

        $this->command->info("Starting import of $highestRow rows...");
        $importedCount = 0;
        $processedPeople = 0;

        DB::beginTransaction();
        try {
            // Start from row 5 (based on inspection showing data starts there)
            for ($row = 5; $row <= $highestRow; $row++) {
                $policeNumberRaw = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
                $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
                $nameRaw = trim($worksheet->getCell('D' . $row)->getValue() ?? '');

                if (empty($nameRaw) && empty($policeNumberRaw)) {
                    continue;
                }

                $policeNumberNormalized = $this->normalizeArabicDigits($policeNumberRaw);
                $nameNormalized = $this->normalizeName($nameRaw);
                
                // Find personnel record to link the entry
                $person = Personnel::where('police_number', $policeNumberNormalized)
                    ->orWhere('name', 'LIKE', '%' . $nameRaw . '%')
                    ->first();

                // Column range for bonus years (E to N based on highest col N)
                $columns = ['E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'];
                foreach ($columns as $col) {
                    $yearRaw = trim($worksheet->getCell($col . $row)->getValue() ?? '');
                    if (empty($yearRaw)) {
                        continue;
                    }

                    $year = $this->normalizeArabicDigits($yearRaw);
                    if (!is_numeric($year) || strlen($year) < 4) {
                        continue;
                    }

                    $bonusDate = $year . '-01-01';

                    // Prevent duplicate entries for the same person and same year
                    if ($person) {
                        $exists = LedgerEntry::where('ledger_id', $ledgerId)
                            ->where('person_id', $person->id)
                            ->whereHas('values', function ($query) use ($fieldMap, $bonusDate) {
                                $query->where('field_id', $fieldMap['bonusGrantDate']->id)
                                      ->where('value_date', $bonusDate);
                            })->exists();

                        if ($exists) {
                            continue;
                        }
                    }

                    // Auto-increment serial number for the ledger
                    $lastSerial = LedgerEntry::where('ledger_id', $ledgerId)->max('serial_number') ?? 0;
                    $serialNumber = $lastSerial + 1;

                    // Create the main ledger entry
                    $entry = LedgerEntry::create([
                        'ledger_id' => $ledgerId,
                        'person_id' => $person ? $person->id : null,
                        'serial_number' => $serialNumber,
                    ]);

                    // Map values for the entry
                    $entryValues = [
                        'serialNumber' => $serialNumber,
                        'rank' => $rankName,
                        'policeNumber' => $policeNumberRaw, // Original from sheet
                        'fullName' => $nameRaw, // Original from sheet
                        'bonusGrantDate' => $bonusDate,
                        'workUnit' => $person ? ($person->subDepartment?->name ?? $person->department?->name ?? $person->assigned_work) : '',
                        'appointmentDate' => $person?->hire_date?->format('Y-m-d'),
                        'lastPromotionDate' => $person?->last_promotion_date?->format('Y-m-d'),
                    ];

                    // Save each field value
                    foreach ($entryValues as $key => $val) {
                        if ($val !== null && isset($fieldMap[$key])) {
                            $field = $fieldMap[$key];
                            $this->saveValue($entry->id, $field, $val);
                        }
                    }

                    $importedCount++;
                }

                $processedPeople++;
                if ($processedPeople % 20 == 0) {
                    $this->command->info("Processed $processedPeople people, created $importedCount total entries...");
                }
            }

            DB::commit();
            $this->command->info("Import completed! Total entries imported: $importedCount");
        } catch (\Exception $e) {
            DB::rollBack();
            $this->command->error("Import failed: " . $e->getMessage());
            $this->command->error($e->getTraceAsString());
        }
    }

    /**
     * Save a specific field value for a ledger entry.
     */
    private function saveValue($entryId, $field, $value)
    {
        $data = [
            'entry_id' => $entryId,
            'field_id' => $field->id,
        ];

        switch ($field->type) {
            case 'number':
                $data['value_number'] = (float)$value;
                break;
            case 'date':
                $data['value_date'] = $value;
                break;
            case 'boolean':
                $data['value_boolean'] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                break;
            default:
                $data['value_string'] = (string)$value;
        }

        LedgerEntryValue::create($data);
    }

    /**
     * Convert Arabic digits to English digits.
     */
    private function normalizeArabicDigits($str)
    {
        $arabic = ['۰', '۱', '۲', '۳', '٤', '٥', '٦', '۷', '۸', '۹', '٠', '١', '٢', '٣', '٤', '٥', '٦', '۷', '٨', '٩'];
        $english = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        return str_replace($arabic, $english, (string)$str);
    }

    /**
     * Basic normalization for names to improve searching.
     */
    private function normalizeName($name)
    {
        $search = ['أ', 'إ', 'آ', 'ة', 'ى'];
        $replace = ['ا', 'ا', 'ا', 'ه', 'ي'];
        return str_replace($search, $replace, $name);
    }
}
