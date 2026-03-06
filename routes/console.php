<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

use Illuminate\Support\Facades\Schedule;
use App\Http\Controllers\BackupController;
use App\Services\NotificationService;

Schedule::call(function () {
    BackupController::generateBackup('auto');
})->dailyAt('02:00');

Schedule::call(function (NotificationService $service) {
    $service->checkLicenseExpiry();
    $service->checkPersonnelLicenseExpiry();
    $service->checkMissionsExpiry();
    $service->checkVacationsExpiry();
    $service->checkEvaluationsDue();
    $service->checkWeaponsBanMedicalLiftDate();
})->everyFourHours();

Schedule::call(function (NotificationService $service) {
    $service->checkReminders();
})->everyMinute();
