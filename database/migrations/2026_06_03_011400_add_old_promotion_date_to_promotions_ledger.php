<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\LedgerDefinition;
use App\Models\LedgerField;
use App\Models\LedgerEntry;
use App\Models\LedgerEntryValue;
use App\Models\Rank;
use App\Models\Personnel;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Ensure the promotions-ledger definition exists
        $ledgerId = 'promotions-ledger';
        $ledger = LedgerDefinition::find($ledgerId);
        if (!$ledger) {
            return;
        }

        // 2. Add 'current_rank' if not exists
        $currentRankField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'current_rank')
            ->first();
        if (!$currentRankField) {
            $maxOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;
            $currentRankField = LedgerField::create([
                'ledger_id'  => $ledgerId,
                'key'        => 'current_rank',
                'label'      => 'الرتبة الحالية',
                'type'       => 'string',
                'required'   => false,
                'sort_order' => $maxOrder + 1,
            ]);
        }

        // 3. Add 'old_promotion_date' if not exists
        $oldPromotionDateField = LedgerField::where('ledger_id', $ledgerId)
            ->where('key', 'old_promotion_date')
            ->first();
        if (!$oldPromotionDateField) {
            $maxOrder = LedgerField::where('ledger_id', $ledgerId)->max('sort_order') ?? 0;
            $oldPromotionDateField = LedgerField::create([
                'ledger_id'  => $ledgerId,
                'key'        => 'old_promotion_date',
                'label'      => 'تاريخ الترقية السابق',
                'type'       => 'date',
                'required'   => false,
                'sort_order' => $maxOrder + 1,
            ]);
        }

        // 4. Retrieve necessary fields
        $promotionDateField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'promotion_date')->first();
        $newRankField = LedgerField::where('ledger_id', $ledgerId)->where('key', 'new_rank')->first();

        if (!$promotionDateField || !$newRankField) {
            return;
        }

        // Get all personnel IDs who have entries in promotions-ledger
        $personIds = LedgerEntry::where('ledger_id', $ledgerId)
            ->whereNotNull('person_id')
            ->distinct()
            ->pluck('person_id');

        foreach ($personIds as $personId) {
            $person = Personnel::find($personId);
            if (!$person) {
                continue;
            }

            // Get all entries for this person in promotions-ledger, sorted by their promotion date ascending
            $entries = LedgerEntry::where('ledger_id', $ledgerId)
                ->where('person_id', $personId)
                ->get()
                ->map(function ($entry) use ($promotionDateField) {
                    $val = LedgerEntryValue::where('entry_id', $entry->id)
                        ->where('field_id', $promotionDateField->id)
                        ->first();
                    $entry->promo_date = $val ? ($val->value_date ?? $val->value_string) : null;
                    return $entry;
                })
                ->filter(fn($e) => !empty($e->promo_date))
                ->sortBy(fn($e) => $e->promo_date)
                ->values();

            for ($i = 0; $i < $entries->count(); $i++) {
                $entry = $entries[$i];

                // Check if current_rank is already filled
                $hasCurrentRank = LedgerEntryValue::where('entry_id', $entry->id)
                    ->where('field_id', $currentRankField->id)
                    ->exists();

                // Check if old_promotion_date is already filled
                $hasOldPromoDate = LedgerEntryValue::where('entry_id', $entry->id)
                    ->where('field_id', $oldPromotionDateField->id)
                    ->exists();

                if ($hasCurrentRank && $hasOldPromoDate) {
                    continue;
                }

                $calculatedCurrentRankTitle = null;
                $calculatedOldPromoDate = null;

                if ($i > 0) {
                    // Subsequent promotions: current rank is the new rank of the previous promotion entry
                    $prevEntry = $entries[$i - 1];
                    $prevNewRankVal = LedgerEntryValue::where('entry_id', $prevEntry->id)
                        ->where('field_id', $newRankField->id)
                        ->first();

                    $prevNewRankId = $prevNewRankVal ? ($prevNewRankVal->value_string ?? $prevNewRankVal->value_json) : null;
                    if (is_array($prevNewRankId) && isset($prevNewRankId['value'])) {
                        $prevNewRankId = $prevNewRankId['value'];
                    }

                    if ($prevNewRankId) {
                        $prevRank = Rank::find($prevNewRankId);
                        if ($prevRank) {
                            $calculatedCurrentRankTitle = $prevRank->title;
                        }
                    }

                    $calculatedOldPromoDate = $prevEntry->promo_date;
                } else {
                    // First promotion:
                    // Find the new rank of this promotion
                    $newRankVal = LedgerEntryValue::where('entry_id', $entry->id)
                        ->where('field_id', $newRankField->id)
                        ->first();
                    $newRankId = $newRankVal ? ($newRankVal->value_string ?? $newRankVal->value_json) : null;
                    if (is_array($newRankId) && isset($newRankId['value'])) {
                        $newRankId = $newRankId['value'];
                    }

                    if ($newRankId) {
                        // Find the rank immediately below the new rank in order
                        $targetRank = Rank::find($newRankId);
                        if ($targetRank) {
                            $prevRank = Rank::where('rank_category_id', $targetRank->rank_category_id)
                                ->where('order', '<', $targetRank->order)
                                ->orderBy('order', 'desc')
                                ->first();
                            if ($prevRank) {
                                $calculatedCurrentRankTitle = $prevRank->title;
                            }
                        }
                    }

                    // Fallback old promotion date to hire_date if not present
                    $calculatedOldPromoDate = $person->hire_date ? $person->hire_date->format('Y-m-d') : null;
                }

                // Write values if missing
                if (!$hasCurrentRank && $calculatedCurrentRankTitle) {
                    LedgerEntryValue::create([
                        'entry_id'     => $entry->id,
                        'field_id'     => $currentRankField->id,
                        'value_string' => $calculatedCurrentRankTitle,
                    ]);
                }

                if (!$hasOldPromoDate && $calculatedOldPromoDate) {
                    LedgerEntryValue::create([
                        'entry_id'   => $entry->id,
                        'field_id'   => $oldPromotionDateField->id,
                        'value_date' => $calculatedOldPromoDate,
                    ]);
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No down migration required
    }
};
