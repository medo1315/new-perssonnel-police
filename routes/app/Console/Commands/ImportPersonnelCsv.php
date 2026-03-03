<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Personnel;
use App\Models\Rank;
use App\Models\Department;
use App\Models\SubDepartment;
use App\Models\Governate;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ImportPersonnelCsv extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'personnel:import-csv {file : The absolute path to the CSV file} {--update : Update existing records if found}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Import personnel from a CSV file (UTF-8). Maps columns automatically.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $file = $this->argument('file');

        if (!file_exists($file)) {
            $this->error("File NOT found at: $file");
            return 1;
        }

        $this->info("Opening file: $file");

        if (($handle = fopen($file, 'r')) === false) {
            $this->error("Could not open file.");
            return 1;
        }

        // 1. Read Header
        // Use a safe wrapper to remove BOM if present
        $headerLine = fgets($handle);
        // Remove BOM
        $headerLine = preg_replace('/^\xEF\xBB\xBF/', '', $headerLine);
        
        $delimiter = $this->detectDelimiter($headerLine);
        $this->info("Detected delimiter: '$delimiter'");

        $header = str_getcsv($headerLine, $delimiter);
        
        // Map headers to DB fields
        $columnMap = $this->mapHeaders($header);
        
        if (empty($columnMap['name'])) {
            $this->error("Could not find a 'Name' column in the header. Please ensure one of these headers exists: name, Name, الاسم");
            $this->info("Found headers: " . implode(', ', $header));
            return 1;
        }

        $this->info("Mapped Columns:");
        foreach ($columnMap as $field => $index) {
            $this->line(" - $field (Index $index: '{$header[$index]}')");
        }

        if (!$this->confirm('Do you want to proceed with these mappings?', true)) {
            return 1;
        }

        // Reset file pointer to read rows, skipping header
        rewind($handle);
        fgets($handle); // skip header again

        $success = 0;
        $errors = 0;
        $rowNum = 1;

        DB::beginTransaction();

        while (($data = fgetcsv($handle, 0, $delimiter)) !== false) {
            $rowNum++;

            // Skip empty rows
            if (empty($data) || (count($data) === 1 && $data[0] === null)) {
                continue;
            }

            try {
                $attributes = [];
                
                // Extract basic fields
                foreach ($columnMap as $field => $index) {
                    if (isset($data[$index]) && trim($data[$index]) !== '') {
                        $val = trim($data[$index]);
                        
                        // Cleanup numeric fields (prevent Excel scientific notation/float issues)
                        if (in_array($field, ['national_id', 'police_number', 'phone1'])) {
                            // If it ends with .0, remove it
                            if (str_ends_with($val, '.0')) {
                                $val = substr($val, 0, -2);
                            }
                            // Handle scientific notation (like 2.71061E+13)
                            if (stripos($val, 'E+') !== false) {
                                $val = sprintf('%.0f', (float)$val);
                            }
                        }

                        $attributes[$field] = $val;
                    }
                }

                if (empty($attributes['name'])) {
                    $this->warn("Row $rowNum skipped: Name is empty.");
                    $errors++;
                    continue;
                }

                // ---------------------------------------------------------
                // Handle Lookups
                // ---------------------------------------------------------

                // 1. Rank
                if (isset($attributes['rank_lookup'])) {
                    $rankId = $this->resolveRank($attributes['rank_lookup']);
                    if ($rankId) {
                        $attributes['rank_id'] = $rankId;
                    } else {
                        $this->warn("Row $rowNum: Rank '{$attributes['rank_lookup']}' not found.");
                    }
                    unset($attributes['rank_lookup']);
                }

                // 2. Department & SubDepartment
                // Normalize / Map names
                $deptMap = [
                    'ش.إدارية' => 'الشئون الادارية',
                    'ش.ادارية' => 'الشئون الادارية',
                ];

                $targetName = $attributes['sub_department_lookup'] ?? $attributes['department_lookup'] ?? null;
                $targetName = trim($targetName);
                
                if (isset($deptMap[$targetName])) {
                    $targetName = $deptMap[$targetName];
                }

                $foundDept = false;

                if ($targetName) {
                    // Try exact subdepartment match first
                    $subObj = SubDepartment::where('name', 'LIKE', $targetName)->first();
                    if ($subObj) {
                        $attributes['sub_department_id'] = $subObj->id;
                        $attributes['department_id'] = $subObj->department_id;
                        $foundDept = true;
                    } else {
                        // Try Main Department
                        $deptObj = Department::where('name', 'LIKE', $targetName)->first();
                        if ($deptObj) {
                            $attributes['department_id'] = $deptObj->id;
                            $foundDept = true;
                        }
                    }

                    if (!$foundDept) {
                        $this->warn("Row $rowNum: Could not resolve department/sub-department from '$targetName'.");
                    }
                    
                    unset($attributes['sub_department_lookup']);
                    unset($attributes['department_lookup']);
                }


                // 3. Governorate Extraction from Address
                if (!empty($attributes['detailed_address'])) {
                    [$governateId, $cleanedAddress] = $this->resolveGovernate($attributes['detailed_address']);
                    if ($governateId) {
                        $attributes['governorate_id'] = $governateId;
                        $attributes['detailed_address'] = $cleanedAddress;
                    }
                }

                // ---------------------------------------------------------
                // Handle Dates
                // ---------------------------------------------------------
                $dateFields = ['birth_date', 'hire_date', 'confirmation_decision_date'];
                foreach ($dateFields as $df) {
                    if (!empty($attributes[$df])) {
                        try {
                            // Try parsing various formats
                            // Support slash format Y/m/d as seen in CSV
                            $attributes[$df] = Carbon::parse(str_replace('/', '-', $attributes[$df]))->format('Y-m-d');
                        } catch (\Exception $e) {
                            $this->warn("Row $rowNum: Invalid date format for $df ('{$attributes[$df]}'). Ignoring date.");
                            unset($attributes[$df]);
                        }
                    }
                }

                // ---------------------------------------------------------
                // Create or Update
                // ---------------------------------------------------------
                // Check for uniqueness
                $personnel = null;
                if (!empty($attributes['national_id'])) {
                    $personnel = Personnel::where('national_id', $attributes['national_id'])->first();
                } elseif (!empty($attributes['police_number'])) {
                    $personnel = Personnel::where('police_number', $attributes['police_number'])->first();
                }

                if ($personnel) {
                    if ($this->option('update')) {
                        $personnel->update($attributes);
                        $this->info("Row $rowNum: Updated existing personnel.");
                        $success++;
                    } else {
                        $this->warn("Row $rowNum: Personnel already exists (National ID or Police Number). Skipped. Use --update to overwrite.");
                        $errors++;
                    }
                } else {
                    Personnel::create($attributes);
                    $success++;
                }

            } catch (\Exception $e) {
                $this->error("Row $rowNum Error: " . $e->getMessage());
                $errors++;
            }
        }

        DB::commit();
        fclose($handle);

        $this->info("------------------------------------------------");
        $this->info("Import Finished.");
        $this->info("Successfully imported: $success");
        $this->info("Skipped/Errors: $errors");
        $this->info("------------------------------------------------");

        return 0;
    }

    private function detectDelimiter($line)
    {
        $delimiters = [',' => 0, ';' => 0, "\t" => 0];
        foreach ($delimiters as $d => $count) {
            $delimiters[$d] = substr_count($line, $d);
        }
        arsort($delimiters);
        return array_key_first($delimiters);
    }

    private function mapHeaders(array $fileHeaders)
    {
        // Define possible aliases for each DB field
        $definitions = [
            'name' => ['name', 'Name', 'الاسم', 'الإسم', 'اسم الفرد', 'الاسم '],
            'police_number' => ['police_number', 'Police Number', 'رقم الشرطة', 'رقم الشرطه'],
            'national_id' => ['national_id', 'National ID', 'الرقم القومي', 'رقم قومي', 'الرقم القومى'],
            'rank_lookup' => ['rank', 'Rank', 'الدرجة', 'الرتبه', 'الدرجة', 'الدرجه'],
            // In this specific CSV, 'الجهة' usually maps to sub-departments
            'sub_department_lookup' => ['sub_department', 'Sub Department', 'الجهة الفرعية', 'الجهة الفرعية', 'الجهه الفرعيه', 'الجهة'], 
            'birth_date' => ['birth_date', 'Birth Date', 'DOB', 'تاريخ الميلاد'],
            'hire_date' => ['hire_date', 'Hire Date', 'Join Date', 'تاريخ التعيين'],
            'phone1' => ['phone1', 'Phone', 'Mobile', 'رقم الهاتف', 'موبايل', 'رقم الموبايل'],
            'detailed_address' => ['detailed_address', 'Address', 'العنوان', 'محل الإقامة', 'العنوان تفصيليا', 'العنوان بالتفصيل'],
            'assigned_work' => ['assigned_work', 'Work', 'العمل المسند', 'العمل', 'عمل مسند', 'العمل المسند اليه'],
            'job_notes' => ['job_notes', 'Notes', 'ملاحظات', 'أيام التشغيل'],
        ];

        $map = [];
        
        foreach ($fileHeaders as $index => $header) {
            $header = trim($header);
            
            // Checking against definitions
            foreach ($definitions as $fieldKey => $aliases) {
                // Case-insensitive check
                foreach ($aliases as $alias) {
                    if (mb_strtolower($alias) === mb_strtolower($header)) {
                        $map[$fieldKey] = $index;
                        break 2; // Break column loop and alias loop
                    }
                }
            }
        }

        return $map;
    }

    private function resolveRank($rankName)
    {
        $rankName = trim($rankName);
        
        // Direct Mapping for abbreviations
        $map = [
            'أ.ش ممتاز أول' => 'امين ممتاز اول',
            'أ.ش ممتاز ثان' => 'امين ممتاز ثان',
            'أ.ش ممتاز' => 'امين ممتاز', // Ambiguous, but usually implies 'امين شرطة ممتاز' or just 'امين ممتاز' depending on DB
            'أ.ش أول' => 'امين شرطة اول',
            'أ.ش ثان' => 'امين شرطة ثان',
            'أ.ش ثالث' => 'امين شرطة ثالث', // Or 'امين شرطة ثالث'
            'أ.ش ثالث ' => 'امين شرطة ثالث', // Space trim check
            'مساعد أول' => 'مساعد شرطة اول',
            'مساعد ثان' => 'مساعد شرطة ثان',
            'مساعد ثالث' => 'مساعد شرطة ثالث',
            // Some entries in CSV might differ slightly
            'مساعد شرطة أول' => 'مساعد شرطة اول',
            'مساعد شرطة ثان' => 'مساعد شرطة ثان',
            'معاون ثالث' => 'معاون امن ثالث',
            'جندى أول' => 'جندي', // Map to Jundi if Jundi Awal doesn't exist
            'جندى اول' => 'جندي',
            'جندي' => 'جندي',
        ];

        if (isset($map[$rankName])) {
            $target = $map[$rankName];
            $rank = Rank::where('title', 'LIKE', $target)->first();
            if ($rank) return $rank->id;
        }

        // Fuzzy search or cleaned search
        // Try exact match
        $rank = Rank::where('title', 'LIKE', $rankName)->first();
        if ($rank) return $rank->id;

        // Try removing dots? "أ.ش" -> "امين شرطة"
        if (str_contains($rankName, 'أ.ش')) {
             $replaced = str_replace('أ.ش', 'امين شرطة', $rankName);
             $rank = Rank::where('title', 'LIKE', "%$replaced%")->first();
             if ($rank) return $rank->id;
        }

        return null;
    }

    private function resolveGovernate($address)
    {
        if (empty($address)) return [null, $address];

        // Fetch all governates from DB
        static $governates = null;
        if ($governates === null) {
            $governates = Governate::all();
        }

        $originalAddress = $address;
        
        // Match normalized versions
        $normAddress = str_replace(['أ', 'إ', 'آ'], 'ا', $address);
        $normAddress = str_replace('ة', 'ه', $normAddress);

        foreach ($governates as $gov) {
            $govName = $gov->governate_name;
            
            // Normalize gov name for matching
            $normGov = str_replace(['أ', 'إ', 'آ'], 'ا', $govName);
            $normGov = str_replace('ة', 'ه', $normGov);

            if (mb_strpos($normAddress, $normGov) !== false) {
                // Try to remove from original address
                $cleaned = $originalAddress;
                
                // Variations to remove
                $variations = [
                    "محافظة " . $govName,
                    "محافظه " . $govName,
                    "محافظة" . $govName,
                    "محافظه" . $govName,
                    "محافظة / " . $govName,
                    "محافظه / " . $govName,
                    $govName
                ];

                foreach ($variations as $v) {
                    $cleaned = str_replace($v, '', $cleaned);
                }

                $cleaned = trim($cleaned, " \t\n\r\0\x0B,.-/");
                
                return [$gov->id, $cleaned];
            }
        }

        return [null, $address];
    }
}
