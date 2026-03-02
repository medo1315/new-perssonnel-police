<?php

use App\Models\Rank;
use App\Models\RankCategory;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Categories
$categories = [
    2 => 60, // مراقبو الشرطة
    1 => 50, // امناء الشرطة
    3 => 40, // مساعدو الشرطة
    4 => 30, // معاونو الشرطة
    5 => 20, // مندوبين الشرطة
    6 => 10, // ضباط الصف والجنود
];

foreach ($categories as $id => $order) {
    RankCategory::where('id', $id)->update(['order' => $order]);
}

// Ranks
$ranks = [
    // مراقبون
    10 => 4, // ممتاز
    7  => 3, // اول
    8  => 2, // ثان
    9  => 1, // ثالث
    
    // امناء
    1  => 6, // ممتاز اول
    2  => 5, // ممتاز ثان
    3  => 4, // ممتاز
    4  => 3, // اول
    5  => 2, // ثان
    6  => 1, // ثالث
    
    // مساعدون
    14 => 4, // ممتاز
    11 => 3, // اول
    12 => 2, // ثان
    13 => 1, // ثالث
    
    // معاونون
    18 => 6, // ممتاز اول
    19 => 5, // ممتاز ثان
    37 => 4, // ممتاز
    15 => 3, // اول
    16 => 2, // ثان
    17 => 1, // ثالث
    
    // مندوبون
    41 => 4, // ممتاز
    38 => 3, // اول
    39 => 2, // ثان
    40 => 1, // ثالث
    
    // صف وجنود
    35 => 3, // رقيب أول
    34 => 2, // رقيب
    36 => 1, // عريف
    32 => 0, // جندي
];

foreach ($ranks as $id => $order) {
    Rank::where('id', $id)->update(['order' => $order]);
}

echo "Seniority order updated successfully.\n";
