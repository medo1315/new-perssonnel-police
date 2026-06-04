<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class AddIncomingMailLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $definition = require base_path('database/seeders/php_ledgers/incoming-mail-ledger.php');

        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => $definition['id']],
            [
                'name'        => $definition['name'],
                'description' => $definition['description'],
                'category'    => $definition['category'],
            ]
        );

        $newFieldKeys = collect($definition['fields'])->pluck('id')->toArray();
        
        // Remove fields that are no longer in the definition to maintain integrity
        $ledger->fields()->whereNotIn('key', $newFieldKeys)->delete();

        foreach ($definition['fields'] as $index => $field) {
            $options = $field['options'] ?? null;
            
            LedgerField::updateOrCreate(
                [
                    'ledger_id' => $ledger->id,
                    'key'       => $field['id'],
                ],
                [
                    'label'      => $field['label'],
                    'type'       => $field['type'],
                    'required'   => $field['required'] ?? false,
                    'sort_order' => $index,
                    'options'    => $options,
                ]
            );
        }

        $this->command?->info('Incoming Mail Ledger seeded successfully.');
    }
}
