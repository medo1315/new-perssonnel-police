<?php

namespace App\Console\Commands;

use App\Models\Personnel;
use Illuminate\Console\Command;

class ResetPromotionDates extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'personnel:reset-promotion-dates';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Reset last_promotion_date for all personnel to null';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Resetting promotion dates...');

        $count = Personnel::count();
        $bar = $this->output->createProgressBar($count);
        $bar->start();

        Personnel::query()->chunk(100, function ($personnel) use ($bar) {
            foreach ($personnel as $person) {
                $person->update(['last_promotion_date' => null]);
                $bar->advance();
            }
        });

        $bar->finish();
        $this->newLine();
        $this->info('Promotion dates have been reset successfully.');
    }
}
