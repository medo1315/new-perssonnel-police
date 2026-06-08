<?php

use Inertia\Inertia;
use Laravel\Fortify\Features;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\RankController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\PersonController;
use App\Http\Controllers\LedgersController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\PersonRecordController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ScannerController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\VacationController;
use App\Http\Controllers\PromotionController;
use App\Http\Controllers\CourseTypeController;
use App\Http\Controllers\RestController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\AbsenceController;
use App\Http\Controllers\HospitalController;
use App\Http\Controllers\DataImportController;
use App\Support\DashboardTestPermissions;

Route::get('/', function () {
    return redirect()->route('dashboard');
})->name('home');

Route::middleware(['auth'])->group(function () {
    // Dashboard - requires view-dashboard permission
    Route::controller(HomeController::class)->group(function () {
        Route::get('dashboard', 'home')->name('dashboard')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('main', 'dashboard'),
            ),
        );
        Route::get('dashboard/test', 'homeTest')->name('dashboard.test')->middleware(
            DashboardTestPermissions::compatMiddleware(
                null,
                DashboardTestPermissions::allPermissionNames(),
            ),
        );
        Route::get('dashboard/leaves', 'leaves')->name('dashboard.leaves')->middleware('permission:view-dashboard');
        Route::get('dashboard/evaluation', 'evaluation')->name('dashboard.evaluation')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation'),
            ),
        );
        Route::get('dashboard/evaluation/report', 'evaluationReport')->name('dashboard.evaluation.report')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation'),
            ),
        );
        Route::get('dashboard/evaluation/person/{id}', 'personEvaluationDetails')->name('dashboard.evaluation.person')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation'),
            ),
        );
        Route::get('api/dashboard/evaluation', 'evaluationData')->name('dashboard.evaluation.data')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation'),
            ),
        );
        Route::get('dashboard/evaluation-summary', 'evaluationSummary')->name('dashboard.evaluation-summary')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation-summary'),
            ),
        );
        Route::get('dashboard/evaluation-summary/report', 'evaluationSummaryReport')->name('dashboard.evaluation-summary.report')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation-summary'),
            ),
        );
        Route::get('api/dashboard/evaluation-summary', 'evaluationSummaryData')->name('dashboard.evaluation-summary.data')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-dashboard',
                DashboardTestPermissions::permission('appointment-evaluations', 'dashboard.evaluation-summary'),
            ),
        );
        Route::get('api/dashboard/statistics', 'getStatistics')->name('dashboard.statistics')->middleware('permission:view-dashboard');
        Route::get('dashboard/distribution/report', 'distributionReport')->name('dashboard.distribution.report')->middleware('permission:view-dashboard');
        Route::post('dashboard/daily-statistic', 'updateDailyStatistic')->name('dashboard.daily-statistic.store')->middleware('permission:view-dashboard');
        Route::get('dashboard/full-force', 'fullForce')->name('dashboard.full-force')->middleware('permission:view-personnel');
        Route::get('dashboard/drivers', 'drivers')->name('dashboard.drivers')->middleware('permission:view-personnel');
        Route::get('dashboard/penalties', 'penalties')->name('dashboard.penalties')->middleware('permission:view-dashboard');
        Route::get('dashboard/weapons-ban', 'weaponsBan')->name('dashboard.weapons-ban')->middleware('permission:view-dashboard');
        Route::get('api/dashboard/category-personnel', 'getCategoryPersonnel')->name('dashboard.category-personnel')->middleware('permission:view-dashboard');

        // Vacations
        Route::get('vacations', [VacationController::class, 'index'])->name('vacations.index')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-vacations',
                DashboardTestPermissions::permission('vacations', 'vacations.index'),
            ),
        );
        Route::get('api/vacations/data', [VacationController::class, 'data'])->name('api.vacations.data')->middleware('permission:view-vacations');
        Route::get('api/vacations/datatable', [VacationController::class, 'datatable'])->name('api.vacations.datatable')->middleware('permission:view-vacations');
        Route::post('vacations/store', [VacationController::class, 'store'])->name('vacations.store')->middleware('permission:add-vacations');
        Route::post('vacations/bulk-delete', [VacationController::class, 'bulkDestroy'])->name('vacations.bulk-delete')->middleware('permission:delete-vacations');
        Route::put('vacations/{id}', [VacationController::class, 'update'])->name('vacations.update')->middleware('permission:edit-vacations');
        Route::delete('vacations/{id}', [VacationController::class, 'destroy'])->name('vacations.destroy')->middleware('permission:delete-vacations');

        // Rests
        Route::get('rests', [RestController::class, 'index'])->name('rests.index')->middleware('permission:view-rests');
        Route::get('api/rests/datatable', [RestController::class, 'datatable'])->name('api.rests.datatable')->middleware('permission:view-rests');
        Route::get('api/rests/personnel-search', [RestController::class, 'searchPersonnel'])->name('rests.personnel-search')->middleware('permission:view-rests');
        Route::post('rests', [RestController::class, 'store'])->name('rests.store')->middleware('permission:add-rests');
        Route::post('rests/bulk-delete', [RestController::class, 'bulkDestroy'])->name('rests.bulk-delete')->middleware('permission:delete-rests');
        Route::put('rests/{rest}', [RestController::class, 'update'])->name('rests.update')->middleware('permission:edit-rests');
        Route::delete('rests/{rest}', [RestController::class, 'destroy'])->name('rests.destroy')->middleware('permission:delete-rests');

        // Absences
        Route::controller(AbsenceController::class)->group(function () {
            Route::get('/absences', 'index')->name('absences.index')->middleware('permission:view-absences');
            Route::get('/api/absences/datatable', 'datatable')->name('api.absences.datatable')->middleware('permission:view-absences');
            Route::get('/absences/search-personnel', 'searchPersonnel')->name('absences.personnel-search')->middleware('permission:view-absences');
            Route::post('/absences', 'store')->name('absences.store')->middleware('permission:add-absences');
            Route::post('/absences/bulk-delete', 'bulkDestroy')->name('absences.bulk-delete')->middleware('permission:delete-absences');
            Route::put('/absences/{absence}', 'update')->name('absences.update')->middleware('permission:edit-absences');
            Route::delete('/absences/{absence}', 'destroy')->name('absences.destroy')->middleware('permission:delete-absences');
        });
        // Hospitals
        Route::controller(HospitalController::class)->group(function () {
            Route::get('/hospitals', 'index')->name('hospitals.index')->middleware('permission:view-absences');
            Route::get('/hospitals/search-personnel', 'searchPersonnel')->name('hospitals.personnel-search')->middleware('permission:view-absences');
            Route::post('/hospitals', 'store')->name('hospitals.store')->middleware('permission:add-absences');
            Route::post('/hospitals/bulk-delete', 'bulkDestroy')->name('hospitals.bulk-delete')->middleware('permission:delete-absences');
            Route::put('/hospitals/{hospital}', 'update')->name('hospitals.update')->middleware('permission:edit-absences');
            Route::delete('/hospitals/{hospital}', 'destroy')->name('hospitals.destroy')->middleware('permission:delete-absences');
        });


        // Missions
        Route::get('missions', function () {
            return Inertia::render('dashboard/missions/index');
        })->name('missions.index')->middleware('permission:view-missions');

        // Secondments
        Route::get('secondments', function () {
            return Inertia::render('dashboard/secondments/index');
        })->name('secondments.index')->middleware('permission:view-secondments');

        // Secret Monitoring
        Route::get('secret-monitoring', [\App\Http\Controllers\SecretMonitoringController::class, 'index'])->name('secret-monitoring.index')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-secret-monitoring',
                DashboardTestPermissions::permission('deviants-secret-monitoring', 'secret-monitoring.index'),
            ),
        );
        Route::post('secret-monitoring/store', [\App\Http\Controllers\SecretMonitoringController::class, 'store'])->name('secret-monitoring.store')->middleware('permission:add-secret-monitoring');
        Route::post('secret-monitoring/update/{id}', [\App\Http\Controllers\SecretMonitoringController::class, 'update'])->name('secret-monitoring.update')->middleware('permission:add-secret-monitoring');
        Route::post('secret-monitoring/bulk-delete', [\App\Http\Controllers\SecretMonitoringController::class, 'bulkDestroy'])->name('secret-monitoring.bulk-delete')->middleware('permission:add-secret-monitoring');
        Route::delete('secret-monitoring/destroy/{id}', [\App\Http\Controllers\SecretMonitoringController::class, 'destroy'])->name('secret-monitoring.destroy')->middleware('permission:add-secret-monitoring');

        // Cultural Parade
        Route::get('cultural-parade', function () {
            $ledger = \App\Models\LedgerDefinition::with([
                'fields' => function ($q) {
                    $q->orderBy('sort_order');
                }
            ])->findOrFail('cultural-parade-ledger');

            return Inertia::render('dashboard/cultural-parade/index', [
                'ledger' => $ledger
            ]);
        })->name('cultural-parade.index')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-cultural-parade',
                    DashboardTestPermissions::permission('teams', 'cultural-parade.index'),
                ),
            );

        // Promotions
        // Promotions Management (Smart System)
        Route::controller(PromotionController::class)->group(function () {
            Route::get('promotions', 'index')->name('promotions.index')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('specialized', 'promotions.index'),
                ),
            );
            Route::get('api/promotions/eligible', 'getEligible')->name('api.promotions.eligible')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('specialized', 'promotions.index'),
                ),
            );
            Route::post('api/promotions/promote', 'promote')->name('api.promotions.promote')->middleware('permission:edit-ledger-entries');
            Route::post('api/promotions/bulk-promote', 'bulkPromote')->name('api.promotions.bulk-promote')->middleware('permission:edit-ledger-entries');
            Route::post('api/promotions/postpone', 'postpone')->name('api.promotions.postpone')->middleware('permission:edit-ledger-entries');
            Route::post('api/promotions/bulk-postpone', 'bulkPostpone')->name('api.promotions.bulk-postpone')->middleware('permission:edit-ledger-entries');
        });
    });

    // Rank Management
    Route::controller(RankController::class)->group(function () {
        Route::get('rank-overview', 'index')->name('rank-overview')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-rank-overview',
                DashboardTestPermissions::permission('main', 'rank-overview'),
            ),
        );
        Route::post('rank-store', 'rank_store')->name('rank-store')->middleware('permission:manage-ranks');
        Route::get('rank-force/{id}', 'rank_force')->name('rank.force')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-rank-overview',
                DashboardTestPermissions::permission('main', 'rank-overview'),
            ),
        );
        Route::post('rank-category/{id}', 'update_category')->name('rank-category.update')->middleware('permission:manage-ranks');
        Route::post('rank-update/{id}', 'rank_update')->name('rank.update')->middleware('permission:manage-ranks');
        Route::delete('rank-destroy/{id}', 'rank_destroy')->name('rank.destroy')->middleware('permission:manage-ranks');
    });

    // Personnel Managementعرض ومتابعة جميع حالات الإبلاغ بالمرضى للأفراد مع تاريخ الحالة والتشخيص الأخير.


    Route::controller(PersonController::class)->group(function () {
        // Add personnel
        Route::middleware(DashboardTestPermissions::compatMiddleware(
            'add-personnel',
            DashboardTestPermissions::permission('main', 'persons.add'),
        ))->group(function () {
            Route::get('add-person', 'add')->name('persons.add');
        });

        Route::middleware('permission:add-personnel')->group(function () {
            Route::post('personnel', 'store')->name('personnel.store');
        });

        // View personnel
        Route::middleware(DashboardTestPermissions::compatMiddleware(
            'view-personnel',
            DashboardTestPermissions::permission('main', 'persons.index'),
        ))->group(function () {
            Route::get('personnel', 'index')->name('persons.index');
            Route::get('personnel/all', 'all')->name('persons.all');
            Route::get('personnel/stats', 'stats')->name('persons.stats');
            Route::get('api/personnel', 'search')->name('personnel.search');
            Route::get('personnel/export-pdf', 'exportPdf')->name('personnel.export-pdf');
            Route::get('personnel/print-preview', 'printPreview')->name('personnel.print-preview');
            Route::post('personnel/export-custom-pdf', 'exportCustomPdf')->name('personnel.export-custom-pdf');
        });

        Route::middleware('permission:view-personnel')->group(function () {
            Route::get('personnel/inquiry', 'inquiry')->name('personnel.inquiry');
            Route::get('api/personnel/inquiry-data', 'inquiryData')->name('personnel.inquiry.data');
        });

        // View personnel details
        Route::middleware('permission:view-personnel-details')->group(function () {
            Route::get('personnel/view/{id}', 'view')->name('personnel.view');
            Route::get('api/personnel/{id}', 'show')->name('personnel.show');
            Route::get('api/personnel/{id}/raw', 'getRaw')->name('personnel.raw');
            Route::get('api/personnel/{id}/ledger-entries', 'getPersonLedgerEntries')->name('personnel.ledger-entries');
            Route::get('api/personnel/{id}/records', 'getPersonRecords')->name('personnel.records');
            Route::get('api/personnel/{id}/record-counts', 'getPersonRecordCounts')->name('personnel.record-counts');
            Route::get('api/personnel/{id}/cultural-parade', 'getCulturalParadeParticipation')->name('personnel.cultural-parade');
            Route::get('personnel/{id}/ledgers-report', 'ledgersReport')->name('personnel.ledgers-report');
            Route::get('personnel/{id}/records-report', 'recordsReport')->name('personnel.records-report');
            Route::get('personnel/{id}/profile-report', 'profileReport')->name('personnel.profile-report');
            Route::get('personnel/attachment/{id}/content', 'getAttachmentContent')->name('personnel.attachment.content');
        });

        // Edit personnel
        Route::middleware('permission:edit-personnel')->group(function () {
            Route::get('personnel/edit/{id}', 'edit')->name('personnel.edit');
            Route::put('personnel/{id}', 'update')->name('personnel.update');
        });

        // Delete personnel
        Route::delete('personnel/{id}', 'destroy')->name('personnel.destroy')->middleware('permission:delete-personnel');

        // Remove driver status (without deleting the person)
        Route::put('personnel/{id}/remove-driver', 'removeDriver')->name('personnel.remove-driver')->middleware('permission:edit-personnel');

    });

    // Department Management
    Route::controller(DepartmentController::class)->group(function () {
        Route::get('departments', 'index')->name('departments.index')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-department-overview',
                DashboardTestPermissions::permission('main', 'departments.index'),
            ),
        );
        Route::post('departments/{id}/set-default', 'setDefault')->name('departments.set-default')->middleware('permission:manage-departments');
        Route::get('departments/default/sub-departments', 'defaultSubDepartments')->name('departments.default-sub-departments')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-department-overview',
                DashboardTestPermissions::permission('main', 'departments.default-sub-departments'),
            ),
        );
        Route::get('api/departments/default/sub-departments-list', 'defaultSubDepartmentsList')->name('departments.default-sub-departments-list')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-department-overview',
                DashboardTestPermissions::permission('main', 'departments.default-sub-departments'),
            ),
        );
        Route::get('api/departments/sub-departments-list', 'allSubDepartmentsList')->name('departments.all-sub-departments-list')->middleware('permission:view-dashboard');
        Route::get('departments/{id}', 'showDepartment')->name('department.show')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-department-overview',
                DashboardTestPermissions::permission('main', 'departments.index'),
            ),
        );
        Route::get('departments/sub/{id}', 'showSubDepartment')->name('sub-department.show')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-department-overview',
                [
                    DashboardTestPermissions::permission('main', 'departments.index'),
                    DashboardTestPermissions::permission('main', 'departments.default-sub-departments'),
                ],
            ),
        );
        Route::post('store-department', 'store_department')->name('store-department')->middleware('permission:manage-departments');
        Route::post('store-sub-department', 'storeSubDepartment')->name('store-sub-department')->middleware('permission:manage-departments');
        Route::put('update-department/{id}', 'update')->name('update-department')->middleware('permission:manage-departments');
        Route::delete('delete-department/{id}', 'destroy')->name('delete-department')->middleware('permission:manage-departments');
        Route::put('update-sub-department/{id}', 'updateSubDepartment')->name('update-sub-department')->middleware('permission:manage-departments');
        Route::delete('delete-sub-department/{id}', 'destroySubDepartment')->name('delete-sub-department')->middleware('permission:manage-departments');
    });

    // Ledgers Management
    Route::controller(LedgersController::class)->group(function () {
        // View ledgers
        Route::middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-ledgers',
                DashboardTestPermissions::allPermissionNames(),
            ),
        )->group(function () {
            Route::get('ledgers', 'index')->name('ledgers.index');
            Route::get('ledgers/all', 'all')->name('ledgers.all');
            Route::get('ledgers/category/{category}', 'categoryView')->name('ledgers.category');
        });

        Route::get('ledgers/{id}', 'viewLedger')->name('ledgers.view');

        // Specialized Reports (Moved out of ledgers. prefix to have separate identity)
        Route::prefix('specialized-reports')->group(function () {
            Route::get('alimony', [LedgersController::class, 'alimonyReport'])->name('reports.alimony')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('deviants-secret-monitoring', 'alimony-ledger'),
                ),
            );
            Route::get('disease-reporting', [LedgersController::class, 'diseaseReportingReport'])->name('reports.disease')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('sick', 'disease-reporting-ledger'),
                ),
            );
            Route::get('incentive-bonuses', [LedgersController::class, 'incentiveBonusesReport'])->name('reports.incentive')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('specialized', 'incentive-bonuses-ledger'),
                ),
            );
        });

        Route::prefix('api/specialized-reports')->group(function () {
            Route::get('alimony-data', [LedgersController::class, 'alimonyReportData'])->name('reports.alimony.data')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('deviants-secret-monitoring', 'alimony-ledger'),
                ),
            );
            Route::get('disease-reporting-data', [LedgersController::class, 'diseaseReportingReportData'])->name('reports.disease.data')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('sick', 'disease-reporting-ledger'),
                ),
            );
            Route::post('disease-reporting/bulk-status', [LedgersController::class, 'diseaseReportingBulkStatus'])->name('reports.disease.bulk-status')->middleware('permission:edit-ledger-entries');
            Route::get('incentive-bonuses-data', [LedgersController::class, 'incentiveBonusesReportData'])->name('reports.incentive.data')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('specialized', 'incentive-bonuses-ledger'),
                ),
            );
        });

        Route::prefix('specialized-reports')->group(function () {
            Route::get('medical-active', [LedgersController::class, 'medicalActiveReport'])->name('reports.medical')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('sick', 'medical-active-report'),
                ),
            );
            Route::get('complaints', [LedgersController::class, 'viewLedger'])->defaults('id', 'complaints-ledger')->name('reports.complaints')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('deviants-secret-monitoring', 'reports.complaints'),
                ),
            );
            Route::get('judicial-follow-up', [LedgersController::class, 'viewLedger'])->defaults('id', 'judicial-follow-up-ledger')->name('reports.judicial')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('deviants-secret-monitoring', 'judicial-follow-up-ledger'),
                ),
            );
            Route::get('ledger-43', [LedgersController::class, 'ledger43'])->name('reports.ledger43')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
                ),
            );
        });

        Route::prefix('api/specialized-reports')->group(function () {
            Route::get('medical-active-data', [LedgersController::class, 'medicalActiveReportData'])->name('reports.medical.data')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('sick', 'medical-active-report'),
                ),
            );
            Route::get('ledger-43-data', [LedgersController::class, 'ledger43Data'])->name('reports.ledger43.data')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
                ),
            );
            Route::get('ledger-43-daily-summary', [LedgersController::class, 'ledger43DailySummary'])->name('reports.ledger43.daily-summary')->middleware(
                DashboardTestPermissions::compatMiddleware(
                    'view-ledgers',
                    DashboardTestPermissions::permission('ledger43', 'reports.ledger43'),
                ),
            );
        });

        // View ledger entries
        Route::get('api/ledgers/multiple-counts', 'getMultipleLedgersCounts')->name('ledgers.multiple-counts');
        Route::get('api/ledgers/{id}/entries/count', 'getEntriesCount')->name('ledgers.entries.count');
        Route::get('api/ledgers/{id}/status-counts', 'getLedgerStatusCounts')->name('ledgers.status-counts');
        Route::get('api/ledgers/{id}/entries', 'getEntries')->name('ledgers.entries.index');
        Route::get('api/ledgers/{id}/definition', 'getDefinition')->name('ledgers.definition');
        Route::get('api/ledgers/{id}/entries/{entryId}', 'getEntry')->name('ledgers.entries.show');
        Route::get('api/ledgers/{id}/entries/{entryId}/attachments/{fieldKey}', 'viewEntryAttachment')->name('ledgers.entries.attachment');

        // Add ledger entries
        Route::post('api/ledgers/{id}/entries', 'storeEntry')->name('ledgers.entries.store')->middleware('permission:add-ledger-entries');
        // Bulk ledger entry actions
        Route::post('api/ledgers/{id}/entries/bulk-archive', 'bulkArchiveEntries')->name('ledgers.entries.bulk-archive')->middleware('permission:edit-ledger-entries');
        Route::post('api/ledgers/{id}/entries/bulk-delete', 'bulkDeleteEntries')->name('ledgers.entries.bulk-delete')->middleware('permission:delete-ledger-entries');
        // Edit ledger entries
        Route::put('api/ledgers/{id}/entries/{entryIndex}', 'updateEntry')->name('ledgers.entries.update')->middleware('permission:edit-ledger-entries');

        // Delete ledger entries
        Route::delete('api/ledgers/{id}/entries/{entryIndex}', 'deleteEntry')->name('ledgers.entries.delete')->middleware('permission:delete-ledger-entries');

        // Export routes
        Route::get('api/ledgers/{id}/export/fields', 'exportFields')->name('ledgers.export.fields');
        Route::get('api/ledgers/{id}/export/entries', 'exportEntries')->name('ledgers.export.entries');
        Route::get('api/ledgers/{id}/export/download', 'exportFullJson')->name('ledgers.export.download');
        Route::get('api/ledgers-export/all', 'exportAllLedgers')->name('ledgers.export.all');
        Route::get('api/ledgers/{id}/definition', 'getLedgerDefinition')->name('ledgers.definition');
    });

    // Person Records Management
    Route::controller(PersonRecordController::class)->group(function () {
        // View records
        Route::middleware('permission:view-person-records')->group(function () {
            Route::get('person-records', 'index')->name('person-records');
            Route::get('person-records/all', 'allpersonswithrecords')->name('person-records.all');
            Route::get('person-records/export-pdf', 'exportPdf')->name('person-records.export-pdf');
        });

        // Add records
        Route::post('person-records/store', 'store_record')->name('person-records.store')->middleware('permission:add-person-records');

        // View attachments
        Route::middleware('permission:view-attachments')->group(function () {
            Route::get('person-records/attachments', 'get_attachments')->name('person-records.attachments');
            Route::get('person-records/attachment/{id}/view', 'view_attachment')->name('person-records.attachment.view');
        });

        // Download attachments
        Route::get('person-records/attachment/{id}/download', 'download_attachment')->name('person-records.attachment.download')->middleware('permission:download-attachments');

        // Delete attachments
        Route::delete('person-records/attachment/{id}', 'delete_attachment')->name('person-records.attachment.delete')->middleware('permission:delete-attachments');
    });

    // Reports
    Route::get('report-personnel', function () {
        return Inertia::render('dashboard/persons/printreport');
    })->name('report-personnel')->middleware('permission:view-reports');

    // Activity Logs
    Route::controller(ActivityLogController::class)->middleware('permission:view-activity-logs')->group(function () {
        Route::get('activity-log', 'index')->name('activity-log.index');
        Route::get('activity-log/list', 'list')->name('activity-log.list');
        Route::get('activity-log/log-names', 'getLogNames')->name('activity-log.log-names');
        Route::get('activity-log/event-types', 'getEventTypes')->name('activity-log.event-types');
        Route::get('activity-log/subject-types', 'getSubjectTypes')->name('activity-log.subject-types');
        Route::get('activity-log/ledgers', 'getLedgers')->name('activity-log.ledgers');
        Route::get('activity-log/users', 'getUsers')->name('activity-log.users');
    });

    // Backup Management
    Route::controller(BackupController::class)->middleware('permission:manage-backup')->group(function () {
        Route::get('backup', 'index')->name('backup.index');
        Route::post('backup/create', 'create')->name('backup.create');
        Route::post('backup/upload', 'upload')->name('backup.upload');
        Route::post('backup/restore/{id}', 'restore')->name('backup.restore');
        Route::get('backup/download/{id}', 'download')->name('backup.download');
        Route::delete('backup/delete/{id}', 'destroy')->name('backup.delete');
        Route::post('backup/clear-all-data', 'clearAllData')->name('backup.clear-all-data');
    });

    // Notifications
    Route::controller(NotificationController::class)->group(function () {
        Route::middleware('permission:view-notifications')->group(function () {
            Route::get('notifications', 'index')->name('notifications');
            Route::get('notifications/unread-count', 'getUnreadCount')->name('notifications.unread-count');
            Route::get('notifications/latest', 'getLatest')->name('notifications.latest');
        });


        Route::middleware('permission:manage-notifications')->group(function () {
            Route::post('notifications/{id}/read', 'markAsRead')->name('notifications.read');
            Route::post('notifications/read-all', 'markAllAsRead')->name('notifications.read-all');
            Route::delete('notifications/{id}', 'destroy')->name('notifications.delete');
        });

        Route::middleware('permission:manage-notification-settings')->group(function () {
            // Notification Settings
            Route::get('notifications/settings', [\App\Http\Controllers\NotificationSettingsController::class, 'index'])->name('notifications.settings');
            Route::put('notifications/settings/{id}', [\App\Http\Controllers\NotificationSettingsController::class, 'update'])->name('notifications.settings.update');
        });
    });

    // Reminders
    Route::controller(\App\Http\Controllers\ReminderController::class)->group(function () {
        Route::get('reminders', 'index')->name('reminders.index')->middleware('permission:view-reminders');
        Route::post('reminders', 'store')->name('reminders.store')->middleware('permission:add-reminders');
        Route::put('reminders/{id}', 'update')->name('reminders.update')->middleware('permission:edit-reminders');
        Route::delete('reminders/{id}', 'destroy')->name('reminders.destroy')->middleware('permission:delete-reminders');
        Route::post('reminders/{id}/toggle', 'toggle')->name('reminders.toggle')->middleware('permission:toggle-reminders');
    });


    Route::controller(UserController::class)->group(function () {
        // View users - requires view-users permission
        Route::middleware('permission:view-users')->group(function () {
            Route::get('users', 'index')->name('users.index');
            Route::get('users/all', 'all')->name('users.all');
            Route::get('users/roles', 'getRoles')->name('users.roles');
        });

        // Add users - requires add-users permission
        Route::middleware('permission:add-users')->group(function () {
            Route::get('users/add', 'create')->name('users.create');
            Route::post('users', 'store')->name('users.store');
        });

        // Edit users - requires edit-users permission
        Route::middleware('permission:edit-users')->group(function () {
            Route::get('users/{user}/edit', 'edit')->name('users.edit');
            Route::put('users/{user}', 'update')->name('users.update');
            Route::patch('users/{user}/toggle-status', 'toggleStatus')->name('users.toggle-status');
        });

        // Delete users - requires delete-users permission
        Route::delete('users/{user}', 'destroy')->name('users.destroy')->middleware('permission:delete-users');
    });

    // API Routes for Roles and Permissions
    Route::controller(RoleController::class)->prefix('api')->group(function () {
        // View roles
        Route::middleware('permission:view-roles')->group(function () {
            Route::get('roles', 'index')->name('api.roles.index');
            Route::get('roles/{role}', 'show')->name('api.roles.show');
            Route::get('permissions', 'permissions')->name('api.permissions.index');
        });

        // Add roles
        Route::post('roles', 'store')->name('api.roles.store')->middleware('permission:add-roles');

        // Edit roles
        Route::put('roles/{role}', 'update')->name('api.roles.update')->middleware('permission:edit-roles');

        // Delete roles
        Route::delete('roles/{role}', 'destroy')->name('api.roles.destroy')->middleware('permission:delete-roles');
    });

    // Scanner Bridge Control
    Route::post('api/scanner/start-bridge', [ScannerController::class, 'startBridge'])->name('api.scanner.start');
    Route::get('api/scanner/bridge/download', [ScannerController::class, 'downloadBridge'])->name('scanner.bridge.download');

    // Teams Management
    Route::controller(TeamController::class)->group(function () {
        Route::get('teams', 'index')->name('teams.index')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.index'),
            ),
        );
        Route::get('teams/report', 'teamsReport')->name('teams.report')->middleware('permission:view-teams');
        Route::get('teams/periodic-training-report', 'periodicTrainingReport')->name('teams.periodic-training-report')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.periodic-training-report'),
            ),
        );
        Route::get('api/teams/report-data', 'teamsReportData')->name('teams.report-data')->middleware('permission:view-teams');
        Route::get('api/teams/periodic-training-report-data', 'periodicTrainingReportData')->name('teams.periodic-training-report-data')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.periodic-training-report'),
            ),
        );
        Route::get('api/teams/data', 'data')->name('teams.data')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.index'),
            ),
        );
        Route::get('api/teams/active-personnel-data', 'activePersonnelData')->name('teams.active-personnel-data')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.index'),
            ),
        );
        Route::get('api/teams/statistics', 'statistics')->name('teams.statistics')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.index'),
            ),
        );
        Route::get('api/teams/personnel-search', 'searchPersonnel')->name('teams.personnel-search')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                DashboardTestPermissions::permission('teams', 'teams.index'),
            ),
        );
        Route::get('api/teams/{team}/members', 'members')->name('teams.members')->middleware(
            DashboardTestPermissions::compatMiddleware(
                'view-teams',
                [
                    DashboardTestPermissions::permission('teams', 'teams.index'),
                    DashboardTestPermissions::permission('teams', 'teams.periodic-training-report'),
                ],
            ),
        );
        Route::post('teams/bulk-archive', 'bulkArchive')->name('teams.bulk-archive')->middleware('permission:archive-teams');
        Route::post('teams/bulk-restore', 'bulkRestore')->name('teams.bulk-restore')->middleware('permission:restore-teams');
        Route::post('teams/bulk-delete', 'bulkDestroy')->name('teams.bulk-delete')->middleware('permission:delete-teams');
        Route::post('teams', 'store')->name('teams.store')->middleware('permission:add-teams');
        Route::put('teams/{team}', 'update')->name('teams.update')->middleware('permission:edit-teams');
        Route::delete('teams/{team}', 'destroy')->name('teams.destroy')->middleware('permission:delete-teams');
        Route::post('teams/{team}/archive', 'archive')->name('teams.archive')->middleware('permission:archive-teams');
        Route::post('teams/{team}/restore', 'restore')->name('teams.restore')->middleware('permission:restore-teams');
        Route::post('teams/{team}/complete', 'complete')->name('teams.complete')->middleware('permission:complete-teams');
        Route::get('teams/personnel-by-type/{type}', 'personnelByType')->name('teams.personnel-by-type')->middleware('permission:view-teams')->where('type', '.*');
        Route::post('teams/{team}/personnel/{personnel}/update-dates', 'updatePersonnelDates')->name('teams.personnel.update-dates')->middleware('permission:edit-teams');
        Route::post('teams/{team}/save-results', 'saveResults')->name('teams.save-results')->middleware('permission:save-team-results');
    });

    // Course Types Management
    Route::controller(CourseTypeController::class)->group(function () {
        Route::get('api/course-types', 'index')->name('course-types.index');
        Route::post('api/course-types', 'store')->name('course-types.store');
        Route::patch('api/course-types/{courseType}', 'update')->name('course-types.update');
        Route::delete('api/course-types/{courseType}', 'destroy')->name('course-types.destroy');
    });
    // Settings Management
    Route::controller(SettingsController::class)->group(function () {
        Route::get('settings/print', 'printSettings')->name('settings.print')->middleware('permission:manage-settings');
        Route::put('api/settings/department/{id}/print', 'updateDepartmentPrintSettings')->name('api.settings.department.print')->middleware('permission:manage-settings');
        Route::post('api/settings/system-logo', 'updateSystemLogo')->name('api.settings.system-logo')->middleware('permission:manage-settings');
        Route::post('api/settings/import-data', [DataImportController::class, 'import'])->name('api.data.import')->middleware('permission:manage-settings');
    });
});

// Clear All Caches
Route::get('clear-cache', function () {
    Illuminate\Support\Facades\Artisan::call('cache:clear');
    Illuminate\Support\Facades\Artisan::call('config:clear');
    Illuminate\Support\Facades\Artisan::call('route:clear');
    Illuminate\Support\Facades\Artisan::call('view:clear');
    Illuminate\Support\Facades\Artisan::call('event:clear');

    return response()->json([
        'success' => true,
        'message' => 'All caches cleared successfully!',
        'cleared' => ['cache', 'config', 'route', 'view', 'event'],
    ])->withHeaders([
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
                'Pragma' => 'no-cache',
                'Expires' => '0',
            ]);
})->name('clear-cache');

require __DIR__ . '/settings.php';
