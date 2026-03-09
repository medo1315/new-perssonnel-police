<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = \Illuminate\Http\Request::create('/activity-log/list', 'GET', ['causer_id' => '1', 'draw' => 1, 'start' => 0, 'length' => 10]);
$controller = app('App\Http\Controllers\ActivityLogController');

$response = $controller->list($request);
if ($response instanceof \Illuminate\Http\JsonResponse) {
    $data = $response->getData(true);
    echo "Count from controller: " . count($data['data']) . "\n";
    echo "Records Total: " . $data['recordsTotal'] . "\n";
    echo "Records Filtered: " . $data['recordsFiltered'] . "\n";
}
