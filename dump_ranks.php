<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$fp = fopen('lookups_ranks.txt', 'w');
fwrite($fp, "RANKS:\n");
foreach(App\Models\Rank::all() as $r) {
    fwrite($fp, $r->title . "\n");
}
fclose($fp);
