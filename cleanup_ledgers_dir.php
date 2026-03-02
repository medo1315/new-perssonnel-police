<?php
$dir = 'database/seeders/php_ledgers/';
$files = glob($dir . '*.php');

foreach ($files as $file) {
    $content = file_get_contents($file);
    
    // Pattern to match ['id' => 'notes', ...] entry in the fields array
    // We want to be careful to match the whole array element
    $pattern = "/\s+\[\s*'id'\s*=>\s*'notes'[^\]]+\],\s*/u";
    
    $newContent = preg_replace($pattern, "\n", $content);
    
    if ($newContent !== $content) {
        file_put_contents($file, $newContent);
        echo "Updated $file\n";
    }
}
echo "Cleanup of php_ledgers directory complete.\n";
