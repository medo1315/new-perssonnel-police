<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = \Illuminate\Http\Request::create('/activity-log/list', 'GET', ['causer_id' => '1', 'ledger_id' => '1', 'personnel_id' => '1']);
$controller = app('App\Http\Controllers\ActivityLogController');

// Let's dump the request variables to see if they are set correctly
var_dump($request->filled('causer_id'));
var_dump($request->input('causer_id'));

$query = \Spatie\Activitylog\Models\Activity::query();
if ($request->filled('causer_id')) {
    $query->where('causer_id', $request->causer_id);
}
echo "Query SQL:\n" . $query->toSql() . "\n";
echo "Bindings:\n";
var_dump($query->getBindings());

$response = $controller->list($request);
if ($response instanceof \Illuminate\Http\JsonResponse) {
    $data = $response->getData(true);
    echo "Count from controller: " . count($data['data']) . "\n";
//     var_dump($data['data'][0]);
}

