<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Event;
use App\Events\PersonnelCreated;
use App\Events\PersonnelUpdated;
use App\Events\PersonnelDeleted;
use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Events\LedgerEntryDeleted;
use App\Listeners\NotificationListener;
use App\Listeners\UpdateRankListener;
use App\Listeners\WeaponsBanSyncListener;
use App\Listeners\MedicalDecisionWeaponsBanSyncListener;
use App\Listeners\SickLeaveSyncListener;
use App\Listeners\DiseaseReportingSyncListener;
use App\Listeners\WorkInjuriesSyncListener;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        // Personnel Events
        Event::listen(
            PersonnelCreated::class,
            [NotificationListener::class, 'handle']
        );
        Event::listen(
            PersonnelUpdated::class,
            [NotificationListener::class, 'handle']
        );
        Event::listen(
            PersonnelDeleted::class,
            [NotificationListener::class, 'handle']
        );

        // Ledger Events
        Event::listen(
            LedgerEntryCreated::class,
            [NotificationListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [UpdateRankListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [WeaponsBanSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [NotificationListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [UpdateRankListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [WeaponsBanSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleCreated']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [SickLeaveSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [MedicalDecisionWeaponsBanSyncListener::class, 'handleUpdated']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [SickLeaveSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [DiseaseReportingSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [DiseaseReportingSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryCreated::class,
            [WorkInjuriesSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryUpdated::class,
            [WorkInjuriesSyncListener::class, 'handle']
        );
        Event::listen(
            LedgerEntryDeleted::class,
            [WorkInjuriesSyncListener::class, 'handleDeleted']
        );
        Event::listen(
            LedgerEntryDeleted::class,
            [NotificationListener::class, 'handle']
        );
    }
}
