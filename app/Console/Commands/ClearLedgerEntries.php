<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ClearLedgerEntries extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ledger:clear-entries {--force : Force the operation to run without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clear all ledger entries and values from the database (Does not delete ledger definitions)';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        if (!$this->option('force') && !$this->confirm('Are you sure you want to delete ALL ledger entries? This action cannot be undone.', true)) {
            $this->info('Operation cancelled.');
            return;
        }

        $this->info('Clearing ledger entries...');

        Schema::disableForeignKeyConstraints();

        try {
            DB::table('ledger_entry_values')->truncate();
            $this->info('Truncated ledger_entry_values table.');

            DB::table('ledger_entries')->truncate();
            $this->info('Truncated ledger_entries table.');

            // Also clear activity log related to these? Maybe too aggressive.
            // But usually requested when wanting clean start.
            // Let's ask via confirm if I was interactive, but here I'll just do entries as requested.

        } catch (\Exception $e) {
            $this->error('An error occurred: ' . $e->getMessage());
        } finally {
            Schema::enableForeignKeyConstraints();
        }

        $this->info('All ledger entries have been cleared successfully.');
    }
}
