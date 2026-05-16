<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Notification;
use App\Models\Personnel;

$notifications = Notification::whereNull('metadata->department_id')->get();
$count = 0;
foreach ($notifications as $n) {
    $deptId = null;
    if (in_array($n->related_model_type, ['Personnel', 'App\Models\Personnel'])) {
        $p = Personnel::find($n->related_model_id);
        if ($p) $deptId = $p->department_id;
    }
    
    if ($deptId) {
        $meta = $n->metadata;
        $meta['department_id'] = $deptId;
        $n->metadata = $meta;
        $n->save();
        $count++;
    }
}
echo "Updated $count notifications.";
