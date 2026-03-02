<?php

$dir = __DIR__ . '/database/seeders/php_ledgers';
$files = glob($dir . '/*.php');

foreach ($files as $file) {
    $content = file_get_contents($file);
    
    // Set category to empty string
    $content = preg_replace("/'category'\s*=>\s*'.*?'/", "'category'    => ''", $content);

    file_put_contents($file, $content);
    echo "Removed category from " . basename($file) . "\n";
}
