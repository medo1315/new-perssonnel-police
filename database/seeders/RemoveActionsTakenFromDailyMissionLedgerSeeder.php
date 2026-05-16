<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;

class RemoveActionsTakenFromDailyMissionLedgerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $definition = require base_path('database/seeders/php_ledgers/daily-mission-ledger.php');

        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => $definition['id']],
            [
                'name'        => $definition['name'],
                'description' => $definition['description'],
                'category'    => $definition['category'],
            ]
        );

        $newFieldKeys = collect($definition['fields'])->pluck('id')->toArray();
        
        // This will delete 'actionsTaken' from the database for this ledger
        $ledger->fields()->whereNotIn('key', $newFieldKeys)->delete();

        foreach ($definition['fields'] as $index => $field) {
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
                ]
            );
        }

        $this->command->info('Daily Mission Ledger updated: actionsTaken field removed.');
    }
}
