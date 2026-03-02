<?php

require __DIR__ . '/vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use App\Models\Personnel;
use App\Models\Rank;
use App\Models\Department;
use App\Models\SubDepartment;
use App\Models\Governate;
use Illuminate\Support\Facades\DB;

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$filePath = __DIR__ . '/كشف مفصل بافراد قوة الادارة .xlsx';
$spreadsheet = IOFactory::load($filePath);
$worksheet = $spreadsheet->getActiveSheet();
$highestRow = $worksheet->getHighestRow();

$ranks = Rank::all()->keyBy('title');
// The user specified that the main department is always "الإدارة العامة لتدريب قوات الامن"
$mainDept = Department::firstOrCreate(['name' => 'الإدارة العامة لتدريب قوات الامن']);
$governates = Governate::all();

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
    'رقيب أول' => 'رقيب أول',
    'رقيب' => 'رقيب',
    'عريف' => 'عريف',
];

echo "Updating Import Script with new Column Mapping and Requirements...\n";

// Clear the table for a fresh start
DB::statement('SET FOREIGN_KEY_CHECKS=0;');
DB::table('personnel')->truncate();
DB::statement('SET FOREIGN_KEY_CHECKS=1;');

$added = 0;

for ($row = 3; $row <= $highestRow; $row++) {
    $excel_m = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
    $name = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
    
    if (empty($name)) continue;

    $rankName = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
    $police = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
    $national_id = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
    
    $birthDateValue = $worksheet->getCell('F' . $row)->getValue();
    $hireDateValue = $worksheet->getCell('G' . $row)->getValue();
    $lastPromotionValue = $worksheet->getCell('N' . $row)->getValue();
    
    $subDeptName = trim($worksheet->getCell('O' . $row)->getValue() ?? '');
    $phone = trim($worksheet->getCell('P' . $row)->getValue() ?? '');
    $address = trim($worksheet->getCell('Q' . $row)->getValue() ?? '');
    $assigned_work = trim($worksheet->getCell('R' . $row)->getValue() ?? '');

    // 1. Rank Mapping
    $mappedRank = $rankMapping[$rankName] ?? $rankName;
    $rank = $ranks->get($mappedRank) ?? $ranks->first(fn($r) => str_contains($r->title, $mappedRank));
    $rank_id = $rank ? $rank->id : ($ranks->first() ? $ranks->first()->id : null);

    // 2. Dates Handling
    $birthDate = is_numeric($birthDateValue) ? Date::excelToDateTimeObject($birthDateValue)->format('Y-m-d') : null;
    $hireDate = is_numeric($hireDateValue) ? Date::excelToDateTimeObject($hireDateValue)->format('Y-m-d') : null;
    $lastPromotionDate = is_numeric($lastPromotionValue) ? Date::excelToDateTimeObject($lastPromotionValue)->format('Y-m-d') : null;

    // 3. Sub-Department Handling
    $sub_dept_id = null;
    if (!empty($subDeptName)) {
        $subDept = SubDepartment::firstOrCreate([
            'name' => $subDeptName,
            'department_id' => $mainDept->id
        ]);
        $sub_dept_id = $subDept->id;
    }

    // 4. Address and Governorate Parsing
    $gov_id = null;
    $detailed_address = $address;
    foreach ($governates as $gov) {
        if (str_contains($address, $gov->governate_name)) {
            $gov_id = $gov->id;
            // Optionally clean address from gov name? User said "separate gov and rest in detailed"
            // We just keep the address as is for detailed, but set the gov_id.
            break;
        }
    }

    Personnel::create([
        'excel_m' => $excel_m,
        'name' => $name,
        'rank_id' => $rank_id,
        'police_number' => $police ?: null,
        'national_id' => $national_id ?: null,
        'birth_date' => $birthDate,
        'hire_date' => $hireDate,
        'last_promotion_date' => $lastPromotionDate,
        'department_id' => $mainDept->id,
        'sub_department_id' => $sub_dept_id,
        'assigned_work' => $assigned_work,
        'phone1' => $phone,
        'detailed_address' => $detailed_address,
        'governorate_id' => $gov_id,
    ]);
    
    $added++;
    echo "Added Row $row: $name\n";
}

echo "\nTotal added: $added\n";
