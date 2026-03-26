<?php

namespace App\Listeners;
 
use App\Services\NotificationService;
use App\Events\PersonnelCreated;
use App\Events\PersonnelUpdated;
use App\Events\PersonnelDeleted;
use App\Events\LedgerEntryCreated;
use App\Events\LedgerEntryUpdated;
use App\Events\LedgerEntryDeleted;
use App\Models\Notification;
use App\Models\NotificationSetting;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class NotificationListener
{
    protected $notificationService;

    /**
     * Create the event listener.
     */
    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Handle the event.
     */
    public function handle(object $event): void
    {
        $actorName = $event->actor->name ?? 'مستخدم';
        
        $type = 'info';
        $title = '';
        $message = '';
        $category = 'general';
        $relatedModelType = null;
        $relatedModelId = null;

        // Determine the setting key based on the event type
        $settingKey = null;
        if ($event instanceof PersonnelCreated) {
            $settingKey = 'personnel_created';
        } elseif ($event instanceof PersonnelUpdated) {
            $settingKey = 'personnel_updated';
        } elseif ($event instanceof PersonnelDeleted) {
            $settingKey = 'personnel_deleted';
        } elseif ($event instanceof LedgerEntryCreated || $event instanceof LedgerEntryUpdated || $event instanceof LedgerEntryDeleted) {
            // Check for specific ledger setting first
            $ledgerId = $event->ledger->id;
            $settingKey = "ledger_{$ledgerId}";
            
            $setting = NotificationSetting::where('key', $settingKey)->first();
            if ($setting && !$setting->is_enabled) {
                return; // Suppress notification for this specific ledger
            }
            
            // Fallback to general ledger settings if specific one doesn't exist or is enabled
            if ($event instanceof LedgerEntryCreated) {
                $settingKey = 'ledger_entry_created';
            } elseif ($event instanceof LedgerEntryUpdated) {
                $settingKey = 'ledger_entry_updated';
            } elseif ($event instanceof LedgerEntryDeleted) {
                $settingKey = 'ledger_entry_deleted';
            }
        }

        // Check if notifications for this event type are enabled
        if ($settingKey) {
            $setting = NotificationSetting::where('key', $settingKey)->first();
            if ($setting && !$setting->is_enabled) {
                return; // Do not create notification if disabled
            }
        }

        if ($event instanceof PersonnelCreated || $event instanceof PersonnelUpdated || $event instanceof PersonnelDeleted) {
            $personnelName = $event->personnel->name;
            $category = 'personnel';
            $relatedModelType = 'Personnel';
            $relatedModelId = $event->personnel->id;

            if ($event instanceof PersonnelCreated) {
                $title = 'إضافة فرد جديد';
                $message = "قام {$actorName} بإضافة فرد جديد: {$personnelName}";
                $type = 'success';
                
                // Also check for license expiry immediately
                $this->notificationService->checkSinglePersonnelLicenseExpiry($event->personnel);
            } elseif ($event instanceof PersonnelUpdated) {
                $title = 'تحديث بيانات فرد';
                $message = "قام {$actorName} بتحديث بيانات الفرد: {$personnelName}";
                $type = 'info';
                
                // Also check for license expiry immediately
                $this->notificationService->checkSinglePersonnelLicenseExpiry($event->personnel);
            } elseif ($event instanceof PersonnelDeleted) {
                $title = 'حذف فرد';
                $message = "قام {$actorName} بحذف الفرد: {$personnelName}";
                $type = 'warning';
            }
        } elseif ($event instanceof LedgerEntryCreated || $event instanceof LedgerEntryUpdated || $event instanceof LedgerEntryDeleted) {
            $ledgerName = $event->ledger->name;
            $category = 'ledger';
            $relatedModelType = 'LedgerEntry';
            $relatedModelId = $event->entry->id;
            
            // Try to get person name if available
            $personName = $event->entry->person->name ?? 'غير معروف';

            // Extract field values for custom messages
            $values = [];
            foreach ($event->ledger->fields as $field) {
                $val = $event->entry->values->firstWhere('field_id', $field->id);
                if ($val) {
                    $values[$field->key] = $val->value_date ?? $val->value_text ?? $val->value_number ?? '';
                } else {
                    $values[$field->key] = '';
                }
            }

            $action = $event instanceof LedgerEntryCreated ? 'إضافة' : ($event instanceof LedgerEntryUpdated ? 'تحديث' : 'حذف');
            $title = "{$action} في {$ledgerName}";
            $type = $event instanceof LedgerEntryCreated ? 'success' : ($event instanceof LedgerEntryUpdated ? 'info' : 'warning');
            
            // Default message
            $message = "قام {$actorName} بـ {$action} قيد للفرد ({$personName}) في دفتر: {$ledgerName}";

            // Custom messages based on ledger ID
            if ($event instanceof LedgerEntryCreated || $event instanceof LedgerEntryUpdated) {
                switch ($event->ledger->id) {
                    case 'absent-personnel-ledger':
                        $message = "{$action} انقطاع للفرد: {$personName}. تاريخ الانقطاع: {$values['absenceDate']}" . ($values['returnDate'] ? "، تاريخ العودة: {$values['returnDate']}" : "");
                        break;
                    case 'additional-salaries-ledger':
                        $message = "{$action} راتب إضافي للفرد: {$personName}. النوع: {$values['salaryType']}، المبلغ: {$values['salaryPounds']} جنيه، التاريخ: {$values['salaryDate']}";
                        break;
                    case 'alimony-ledger':
                        $message = "{$action} نفقة شرعية للفرد: {$personName}. تاريخ الحكم: {$values['judgmentDate']}، المبلغ: {$values['monthlyAmount']}، المستحقين: {$values['beneficiaries']}";
                        break;
                    case 'annual-leave-ledger':
                    case 'emergency-leave-ledger':
                        $message = "{$action} إجازة للفرد: {$personName}. من: {$values['fromDate']}، إلى: {$values['toDate']}";
                        break;
                    case 'assistants-officers-promotions-ledger':
                        $message = "ترقية الفرد: {$personName}. التاريخ: " . ($values['hireDate'] ?? 'غير محدد');
                        break;
                    case 'internal-transfers-ledger':
                    case 'external-departments-transfers-ledger':
                        $message = "{$action} نقل للفرد: {$personName}. رقم القرار: {$values['decisionNumber']}، الجهة: " . ($values['toUnit'] ?? 'غير محدد') . "، التاريخ: {$values['transferDate']}";
                        break;
                    case 'educational-teams-assistants-ledger':
                    case 'educational-teams-officers-ledger':
                    case 'educational-teams-soldiers-ledger':
                        $message = "{$action} فرقة تعليمية للفرد: {$personName}. النوع: {$values['teamType']}، من: {$values['durationFrom']}، إلى: {$values['durationTo']}";
                        break;
                    case 'hajj-umrah-ledger':
                        $message = "{$action} سفر حج/عمرة للفرد: {$personName}. قيام: {$values['departureDate']}، عودة: {$values['returnDate']}، السبب: {$values['travelReason']}";
                        break;
                    case 'high-qualifications-ledger':
                        $message = "{$action} مؤهل عالٍ للفرد: {$personName}. المؤهل: {$values['qualification']}، التاريخ: {$values['qualificationDate']}، الجهة: {$values['issuingAuthority']}";
                        break;
                    case 'incentive-bonuses-ledger':
                        $message = "{$action} علاوة تشجيعية للفرد: {$personName}. التاريخ: {$values['bonusGrantDate']}، المبلغ: {$values['bonusAmount']}";
                        break;
                    case 'installments-ledger':
                        $message = "{$action} قسط للفرد: {$personName}. القرض: {$values['loanType']}، المبلغ: {$values['amountPounds']}، من: {$values['startDate']} إلى: {$values['endDate']}";
                        break;
                    case 'internal-delegation-ledger':
                    case 'external-delegation-ledger':
                        $message = "{$action} ندب للفرد: {$personName}. الجهة: " . ($values['delegatedUnit'] ?? 'غير محدد') . "، من: {$values['delegationFrom']} إلى: {$values['delegationTo']}";
                        break;
                    case 'complaints-ledger':
                        $message = "{$action} شكوى للفرد: {$personName}. البيان: {$values['requestedData']}، التفاصيل: {$values['dataDetails']}";
                        break;
                    case 'disease-reporting-ledger':
                        $message = "{$action} بلاغ مرضي للفرد: {$personName}. التاريخ: {$values['diseaseReportingDate']}، التشخيص: {$values['medicalCommissionDiagnosis']}، العودة: {$values['returnToWorkDate']}";
                        break;
                    case 'evaluations-ledger':
                        $message = "{$action} تقييم للفرد: {$personName}. القرار: {$values['decision']}، التاريخ: {$values['decisionDate']}";
                        break;
                    case 'promotions-ledger':
                        $message = "تمت ترقية الفرد: {$personName}. إلى درجة: " . ($values['new_rank'] ?? 'غير محدد') . " بتاريخ: {$values['promotion_date']}";
                        break;
                    case 'foreign-ministry-secondment-ledger':
                        $message = "{$action} إعارة للفرد: {$personName}. من: {$values['secondmentStartDate']}، إلى: {$values['secondmentEndDate']}";
                        break;
                }
            }
        }

        if ($title && $message) {
            Notification::create([
                'type' => $type,
                'title' => $title,
                'message' => $message,
                'category' => $category,
                'actor_id' => $event->actor->id ?? null,
                'related_model_type' => $relatedModelType,
                'related_model_id' => $relatedModelId,
                'read' => false,
            ]);
        }
    }
}
