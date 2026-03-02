<?php
$file = 'database/seeders/LedgersSeeder.php';
$lines = file($file);
$newLines = [];
foreach ($lines as $line) {
    if (preg_match("/'id'\s*=>\s*'notes'/", $line)) {
        continue;
    }
    $newLines[] = $line;
}
file_put_contents($file, implode('', $newLines));
echo "Done removing notes fields from $file\n";
