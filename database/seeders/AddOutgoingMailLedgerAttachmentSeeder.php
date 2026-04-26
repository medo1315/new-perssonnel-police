<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;

class AddOutgoingMailLedgerAttachmentSeeder extends Seeder
{
    public function run(): void
    {
        $ledgerId = 'outgoing-mail-ledger';
        $afterField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'attachmentsCount')
            ->first();

        $existingField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'attachment')
            ->first();

        if ($existingField) {
            $existingField->update([
                'label' => 'المرفق',
                'type' => 'attachment',
                'sort_order' => $afterField ? ($afterField->sort_order + 1) : $existingField->sort_order,
                'required' => false,
            ]);

            $this->command?->info('Outgoing Mail Ledger updated: attachment field already exists and was refreshed.');
            return;
        }

        if ($afterField) {
            LedgerField::where('ledger_id', $ledgerId)
                ->where('sort_order', '>', $afterField->sort_order)
                ->increment('sort_order');
        }

        LedgerField::create([
            'ledger_id' => $ledgerId,
            'key' => 'attachment',
            'label' => 'المرفق',
            'type' => 'attachment',
            'sort_order' => $afterField ? ($afterField->sort_order + 1) : 1,
            'required' => false,
        ]);

        $this->command?->info('Outgoing Mail Ledger updated: attachment field added successfully.');
    }
}
