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
use Carbon\Carbon;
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

        // Determine the setting key and check if enabled
        if ($event instanceof PersonnelCreated || $event instanceof PersonnelUpdated || $event instanceof PersonnelDeleted) {
            $settingKey = $event instanceof PersonnelCreated ? 'personnel_created' : ($event instanceof PersonnelUpdated ? 'personnel_updated' : 'personnel_deleted');
            $setting = NotificationSetting::where('key', $settingKey)->first();
            if ($setting && !$setting->is_enabled) {
                return;
            }
        } elseif ($event instanceof LedgerEntryCreated || $event instanceof LedgerEntryUpdated || $event instanceof LedgerEntryDeleted) {
            $ledgerId = $event->ledger->id;
            $specificKey = "ledger_{$ledgerId}";
            $generalKey = $event instanceof LedgerEntryCreated ? 'ledger_entry_created' : ($event instanceof LedgerEntryUpdated ? 'ledger_entry_updated' : 'ledger_entry_deleted');
            
            $specificSetting = NotificationSetting::where('key', $specificKey)->first();
            if ($specificSetting) {
                if (!$specificSetting->is_enabled) return;
            } else {
                $generalSetting = NotificationSetting::where('key', $generalKey)->first();
                if ($generalSetting && !$generalSetting->is_enabled) return;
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
                    case 'secret-observation-ledger':
                        $message = "قام {$actorName} بـ {$action} الفرد ({$personName}) في الملاحظة السرية";
                        break;
                    case 'additional-salaries-ledger':
                        $salaryDateAr = $values['salaryDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['salaryDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} راتب إضافي للفرد: {$personName}. النوع: {$values['salaryType']}، المبلغ: {$values['salaryPounds']} جنيه، التاريخ: {$salaryDateAr}";
                        break;
                    case 'alimony-ledger':
                        $judgmentDateAr = $values['judgmentDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['judgmentDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} نفقة شرعية للفرد: {$personName}. تاريخ الحكم: {$judgmentDateAr}، المبلغ: {$values['monthlyAmount']}، المستحقين: {$values['beneficiaries']}";
                        break;
                    case 'annual-leave-ledger':
                    case 'emergency-leave-ledger':
                        $fromDateAr = $values['fromDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['fromDate'])->format('Y/m/d')) : '-';
                        $toDateAr = $values['toDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['toDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} إجازة للفرد: {$personName}. من: {$fromDateAr}، إلى: {$toDateAr}";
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
                        $fromAr = $values['durationFrom'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['durationFrom'])->format('Y/m/d')) : '-';
                        $toAr = $values['durationTo'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['durationTo'])->format('Y/m/d')) : '-';
                        $message = "{$action} فرقة تعليمية للفرد: {$personName}. النوع: {$values['teamType']}، من: {$fromAr}، إلى: {$toAr}";
                        break;
                    case 'hajj-umrah-ledger':
                        $depDateAr = $values['departureDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['departureDate'])->format('Y/m/d')) : '-';
                        $retDateAr = $values['returnDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['returnDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} سفر حج/عمرة للفرد: {$personName}. قيام: {$depDateAr}، عودة: {$retDateAr}، السبب: {$values['travelReason']}";
                        break;
                    case 'high-qualifications-ledger':
                        $qualDateAr = $values['qualificationDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['qualificationDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} مؤهل عالٍ للفرد: {$personName}. المؤهل: {$values['qualification']}، التاريخ: {$qualDateAr}، الجهة: {$values['issuingAuthority']}";
                        break;
                    case 'incentive-bonuses-ledger':
                        $bonusDateAr = $values['bonusGrantDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['bonusGrantDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} علاوة تشجيعية للفرد: {$personName}. التاريخ: {$bonusDateAr}، المبلغ: {$values['bonusAmount']}";
                        break;
                    case 'installments-ledger':
                        $message = "{$action} قسط للفرد: {$personName}. القرض: {$values['loanType']}، المبلغ: {$values['amountPounds']}، من: {$values['startDate']} إلى: {$values['endDate']}";
                        break;
                    case 'internal-delegation-ledger':
                    case 'external-delegation-ledger':
                        $fromAr = $values['delegationFrom'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['delegationFrom'])->format('Y/m/d')) : '-';
                        $toAr = $values['delegationTo'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['delegationTo'])->format('Y/m/d')) : '-';
                        $message = "{$action} ندب للفرد: {$personName}. الجهة: " . ($values['delegatedUnit'] ?? 'غير محدد') . "، من: {$fromAr} إلى: {$toAr}";
                        break;
                    case 'complaints-ledger':
                        $message = "{$action} شكوى للفرد: {$personName}. البيان: {$values['requestedData']}، التفاصيل: {$values['dataDetails']}";
                        break;
                    case 'disease-reporting-ledger':
                        $reportDateAr = $values['diseaseReportingDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['diseaseReportingDate'])->format('Y/m/d')) : '-';
                        $returnDateAr = $values['returnToWorkDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['returnToWorkDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} بلاغ مرضي للفرد: {$personName}. التاريخ: {$reportDateAr}، التشخيص: {$values['medicalCommissionDiagnosis']}، العودة: {$returnDateAr}";
                        break;
                    case 'evaluations-ledger':
                        $evalDateAr = $values['decisionDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['decisionDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} تقييم للفرد: {$personName}. القرار: {$values['decision']}، التاريخ: {$evalDateAr}";
                        break;
                    case 'promotions-ledger':
                        $promoDateAr = $values['promotion_date'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['promotion_date'])->format('Y/m/d')) : '-';
                        $message = "تمت ترقية الفرد: {$personName}. إلى درجة: " . ($values['new_rank'] ?? 'غير محدد') . " بتاريخ: {$promoDateAr}";
                        break;
                    case 'foreign-ministry-secondment-ledger':
                        $fromAr = $values['secondmentStartDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['secondmentStartDate'])->format('Y/m/d')) : '-';
                        $toAr = $values['secondmentEndDate'] ? \App\Helpers\ArabicHelper::arabicDigits(Carbon::parse($values['secondmentEndDate'])->format('Y/m/d')) : '-';
                        $message = "{$action} إعارة للفرد: {$personName}. من: {$fromAr}، إلى: {$toAr}";
                        break;
                    case 'judicial-follow-up-ledger':
                        $message = "قام {$actorName} بـ {$action} الفرد ({$personName}) في المتابعة القضائية";
                        break;
                }
            }
        }

        if ($title && $message) {
            $metadata = [];
            if ($event instanceof PersonnelCreated || $event instanceof PersonnelUpdated || $event instanceof PersonnelDeleted) {
                $metadata['person_id']     = $event->personnel->id;
                $metadata['department_id'] = $event->personnel->department_id;
                $metadata['route_name']    = 'personnel.view';
                $metadata['route_param']   = $event->personnel->id;
            } elseif ($event instanceof LedgerEntryCreated || $event instanceof LedgerEntryUpdated || $event instanceof LedgerEntryDeleted) {
                $metadata['person_id']     = $event->entry->person_id;
                $metadata['person_name']   = $event->entry->person->name ?? null;
                $metadata['department_id'] = $event->entry->person->department_id ?? null;
                $metadata['ledger_id']     = $event->ledger->id;
                $metadata['entry_id']      = $event->entry->id;
                $metadata['route_name']    = 'ledgers.view';
                $metadata['route_param']   = $event->ledger->id;
            }

            Notification::create([
                'type' => $type,
                'title' => $title,
                'message' => $message,
                'category' => $category,
                'actor_id' => $event->actor->id ?? null,
                'related_model_type' => $relatedModelType,
                'related_model_id' => $relatedModelId,
                'metadata' => $metadata,
                'read' => false,
            ]);
        }
    }
}
