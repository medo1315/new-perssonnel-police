<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use Illuminate\Support\Facades\DB;

class UpdateMedicalLedgerFieldsSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'medical-decisions-ledger';
        $ledger = LedgerDefinition::find($ledgerId);
        
        if (!$ledger) return;

        $newFields = [
            ['id' => 'lastDecisionDate', 'label' => 'تاريخ اخر قرار', 'type' => 'date', 'sort_order' => 22],
            ['id' => 'decisionDuration', 'label' => 'مده القرار', 'type' => 'number', 'sort_order' => 23],
            ['id' => 'renewalDate', 'label' => 'تاريخ تجديد القرار', 'type' => 'date', 'sort_order' => 24],
            ['id' => 'removeFromWeaponsBan', 'label' => 'إضافة للمنوعين من حمل السلاح', 'type' => 'boolean', 'sort_order' => 25],
            ['id' => 'banReason', 'label' => 'سبب المنع', 'type' => 'textarea', 'sort_order' => 26],
            ['id' => 'duration', 'label' => 'مدة المنع', 'type' => 'number', 'sort_order' => 27],
            ['id' => 'liftDate', 'label' => 'تاريخ الرفع', 'type' => 'date', 'sort_order' => 28],
        ];

        // Delete the diagnosis field if it exists
        LedgerField::where('ledger_id', $ledgerId)->where('key', 'diagnosis')->delete();

        foreach ($newFields as $f) {
            LedgerField::updateOrCreate(
                ['ledger_id' => $ledgerId, 'key' => $f['id']],
                [
                    'label' => $f['label'],
                    'type' => $f['type'],
                    'required' => false,
                    'sort_order' => $f['sort_order']
                ]
            );
        }
    }
}
