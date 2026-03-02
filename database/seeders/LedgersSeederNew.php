<?php

namespace Database\Seeders;

use App\Models\LedgerField;
use Illuminate\Database\Seeder;
use App\Models\LedgerDefinition;

class LedgersSeederNew extends Seeder
{
    public function run(): void
    {
        // Load all ledger definitions from php_ledgers directory
        $ledgers = $this->loadLedgersFromDirectory(__DIR__ . '/php_ledgers');

        // Seed ledgers
        foreach ($ledgers as $ledgerData) {
            $this->seedLedger($ledgerData);
        }

        $this->command->info('Seeded ' . count($ledgers) . ' ledger definitions successfully!');
    }

    /**
     * Load ledger definitions from PHP files in a directory
     *
     * @param string $directory
     * @return array
     */
    private function loadLedgersFromDirectory(string $directory): array
    {
        $ledgers = [];

        if (!is_dir($directory)) {
            $this->command->warn("Directory not found: {$directory}");
            return $ledgers;
        }

        $files = glob($directory . '/*.php');

        foreach ($files as $file) {
            try {
                $ledgerData = require $file;
                
                if (is_array($ledgerData) && isset($ledgerData['id'])) {
                    $ledgers[] = $ledgerData;
                } else {
                    $this->command->warn("Invalid ledger data in file: " . basename($file));
                }
            } catch (\Exception $e) {
                $this->command->error("Error loading file " . basename($file) . ": " . $e->getMessage());
            }
        }

        return $ledgers;
    }

    /**
     * Seed a single ledger definition
     *
     * @param array $ledgerData
     * @return void
     */
    private function seedLedger(array $ledgerData): void
    {
        // Extract fields from ledger data
        $fields = $ledgerData['fields'] ?? [];
        unset($ledgerData['fields']);

        // Create or update the ledger definition
        $ledger = LedgerDefinition::updateOrCreate(
            ['id' => $ledgerData['id']],
            [
                'name' => $ledgerData['name'],
                'description' => $ledgerData['description'] ?? null,
                'category' => $ledgerData['category'] ?? null,
            ]
        );

        // Delete old fields (for re-seeding)
        $ledger->fields()->delete();

        // Create fields for this ledger
        foreach ($fields as $index => $fieldData) {
            $meta = [];
            // Collect standard meta attributes
            if (isset($fieldData['readonly'])) {
                $meta['readonly'] = $fieldData['readonly'];
            }
            if (isset($fieldData['placeholder'])) {
                $meta['placeholder'] = $fieldData['placeholder'];
            }
            // Add any other non-standard attributes to meta if needed

            LedgerField::create([
                'ledger_id' => $ledger->id,
                'key' => $fieldData['id'],
                'label' => $fieldData['label'],
                'type' => $fieldData['type'],
                'required' => $fieldData['required'] ?? false,
                'sort_order' => $index,
                'options' => $fieldData['options'] ?? null,
                'meta' => !empty($meta) ? $meta : null,
            ]);
        }
    }
}

