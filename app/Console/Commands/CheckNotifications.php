<?php

namespace App\Console\Commands;

use App\Services\NotificationService;
use Illuminate\Console\Command;

class CheckNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:check-notifications';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check for expiring licenses and due evaluations to create notifications';

    /**
     * Execute the console command.
     */
    public function handle(NotificationService $notificationService)
    {
        $this->info('Checking license expiries...');
        $notificationService->checkLicenseExpiry();
        
        $this->info('Checking evaluations due...');
        $notificationService->checkEvaluationsDue();

        $this->info('Checking personnel license expiries...');
        $notificationService->checkPersonnelLicenseExpiry();

        // $this->info('Checking missions expiry...');
        // $notificationService->checkMissionsExpiry();
        
        $this->info('Checking vacations expiry...');
        $notificationService->checkVacationsExpiry();

        $this->info('Checking weapons ban medical lift date...');
        $notificationService->checkWeaponsBanMedicalLiftDate();

        $this->info('Checking reminders...');
        $notificationService->checkReminders();
        
        $this->info('Notifications check completed.');
    }
}
