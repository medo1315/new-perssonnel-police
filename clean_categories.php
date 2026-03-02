<?php

$dir = __DIR__ . '/database/seeders/php_ledgers';
$files = glob($dir . '/*.php');

foreach ($files as $file) {
    if (basename($file) == 'drivers-ledger.php') continue; // Skip if needed
    
    $content = file_get_contents($file);
    
    // Regex to remove patterns like "أولاً: ", "ثانياً - ", "1) ", etc. from the category
    // This will strip anything before a colon or just common numeric prefixes
    $content = preg_replace("/'category'\s*=>\s*'(?:[^:]+[:\-])\s*(.+?)'/", "'category'    => '$1'", $content);
    
    // Also a general cleanup for any remaining "دفاتر " prefix if you want it cleaner
    // $content = preg_replace("/'category'\s*=>\s*'(?:دفاتر\s+)?(.+?)'/", "'category'    => '$1'", $content);

    file_put_contents($file, $content);
    echo "Cleaned category in " . basename($file) . "\n";
}
