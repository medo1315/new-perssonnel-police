<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Personnel;
use App\Models\Rank;
use App\Models\Department;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use Illuminate\Support\Facades\DB;

class PersonnelExcelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $filePath = base_path('كشف مفصل بافراد قوة الادارة .xlsx');
        
        if (!file_exists($filePath)) {
            $this->command->error("Excel file not found at: $filePath");
            return;
        }

        $this->command->info("Reading Excel file...");
        $spreadsheet = IOFactory::load($filePath);
        $worksheet = $spreadsheet->getActiveSheet();
        $highestRow = $worksheet->getHighestRow();

        // Get all ranks and departments for mapping
        $ranks = Rank::all()->keyBy('title');
        $departments = Department::all()->keyBy('name');

        $this->command->info("Starting import of $highestRow rows...");
        $imported = 0;
        $skipped = 0;
        $errors = [];

        // Start from row 3 (row 1 is title, row 2 is headers)
        for ($row = 3; $row <= $highestRow; $row++) {
            try {
                $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
                $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
                $policeNumber = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
                $nationalId = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
                $birthDateValue = $worksheet->getCell('F' . $row)->getValue();
                $hireDateValue = $worksheet->getCell('G' . $row)->getValue();
                $departmentName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
                $phone = trim($worksheet->getCell('P' . $row)->getValue() ?? '');
                $address = trim($worksheet->getCell('Q' . $row)->getValue() ?? '');
                $assignedWork = trim($worksheet->getCell('R' . $row)->getValue() ?? '');

                // Skip empty rows
                if (empty($name) || empty($nationalId)) {
                    $skipped++;
                    continue;
                }

                // Convert Excel date serial numbers to actual dates
                $birthDate = null;
                $hireDate = null;

                if (is_numeric($birthDateValue)) {
                    $birthDate = Date::excelToDateTimeObject($birthDateValue)->format('Y-m-d');
                }

                if (is_numeric($hireDateValue)) {
                    $hireDate = Date::excelToDateTimeObject($hireDateValue)->format('Y-m-d');
                }

                // Map rank abbreviations to full titles
                $rankMapping = [
                    'أ.ش ثالث' => 'امين شرطة ثالث',
                    'أ.ش ثان' => 'امين شرطة ثان',
                    'أ.ش أول' => 'امين شرطة اول',
                    'أ.ش ممتاز' => 'امين شرطة ممتاز',
                    'أ.ش ممتاز أول' => 'امين ممتاز اول',
                    'أ.ش ممتاز ثان' => 'امين ممتاز ثان',
                    'مساعد ثالث' => 'مساعد شرطة ثالث',
                    'مساعد ثان' => 'مساعد شرطة ثان',
                    'مساعد أول' => 'مساعد شرطة اول',
                    'مساعد ممتاز' => 'مساعد شرطة ممتاز',
                    'معاون ثالث' => 'معاون امن ثالث',
                    'معاون ثان' => 'معاون امن ثان',
                    'معاون أول' => 'معاون امن اول',
                    'معاون ممتاز' => 'معاون امن ممتاز',
                    'جندى أول' => 'جندي',
                    'جندى' => 'جندي',
                ];

                // Apply rank mapping
                $mappedRankName = $rankMapping[$rankName] ?? $rankName;

                // Find rank
                $rank = $ranks->get($mappedRankName);
                if (!$rank) {
                    // Try to find similar rank
                    $rank = $ranks->first(function ($r) use ($mappedRankName) {
                        return str_contains($r->title, $mappedRankName) || str_contains($mappedRankName, $r->title);
                    });
                }

                if (!$rank) {
                    $errors[] = "Row $row: Rank not found: $rankName (mapped to: $mappedRankName)";
                    $skipped++;
                    continue;
                }

                // Find department
                $department = $departments->get($departmentName);
                if (!$department) {
                    // Try to find similar department
                    $department = $departments->first(function ($d) use ($departmentName) {
                        return str_contains($d->name, $departmentName) || str_contains($departmentName, $d->name);
                    });
                }

                if (!$department) {
                    $errors[] = "Row $row: Department not found: $departmentName";
                    $skipped++;
                    continue;
                }

                // Check if personnel already exists
                $existing = Personnel::where('national_id', $nationalId)
                    ->orWhere('police_number', $policeNumber)
                    ->first();

                if ($existing) {
                    $this->command->warn("Row $row: Personnel already exists: $name");
                    $skipped++;
                    continue;
                }

                // Create personnel record
                Personnel::create([
                    'name' => $name,
                    'rank_id' => $rank->id,
                    'police_number' => $policeNumber,
                    'national_id' => $nationalId,
                    'birth_date' => $birthDate,
                    'hire_date' => $hireDate,
                    'department_id' => $department->id,
                    'assigned_work' => $assignedWork ?: null,
                    'phone1' => $phone ?: null,
                    'detailed_address' => $address ?: null,
                ]);

                $imported++;

                if ($imported % 50 == 0) {
                    $this->command->info("Imported $imported records...");
                }

            } catch (\Exception $e) {
                $errors[] = "Row $row: " . $e->getMessage();
                $skipped++;
            }
        }

        $this->command->info("Import completed!");
        $this->command->info("Imported: $imported");
        $this->command->info("Skipped: $skipped");

        if (!empty($errors)) {
            $this->command->warn("Errors encountered:");
            foreach (array_slice($errors, 0, 20) as $error) {
                $this->command->error($error);
            }
            if (count($errors) > 20) {
                $this->command->warn("... and " . (count($errors) - 20) . " more errors");
            }
        }
    }
}
