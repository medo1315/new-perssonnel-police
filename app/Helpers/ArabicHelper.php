<?php

namespace App\Helpers;

/**
 * ArabicHelper - Unified Arabic character handling for search and data consistency.
 * 
 * This helper ensures that search queries are resistant to common Arabic spelling variations:
 * - Alif variants (أ، إ، آ، ٱ) are unified to 'ا'
 * - Teh Marbuta (ة) is unified to 'ه'
 * - Diacritics and Kashida (ـ) are removed
 */
class ArabicHelper
{
    /**
     * Normalize an Arabic string into a "canonical" form for comparison.
     * Uses literal characters for replacement to avoid PHP string escaping issues.
     */
    public static function normalize($text)
    {
        if (empty($text)) {
            return (string)$text;
        }

        // 1. Normalize Alif variants (U+0622, U+0623, U+0625, U+0671) to Alif (U+0627)
        $text = preg_replace('/[\x{0622}\x{0623}\x{0625}\x{0671}]/u', 'ا', $text);
        
        // 2. Normalize Teh Marbuta (U+0629) to Heh (U+0647)
        $text = preg_replace('/\x{0629}/u', 'ه', $text);

        // 3. Normalize Alef Maksura (U+0649) to Yeh (U+064A)
        $text = preg_replace('/\x{0649}/u', 'ي', $text);
        
        // 4. Remove Diacritics (U+064B to U+065F) and Kashida (U+0640)
        $text = preg_replace('/[\x{0640}\x{064B}-\x{065F}]/u', '', $text);

        return $text;
    }

    /**
     * Get a REGEXP pattern that matches Arabic variants.
     * This allows searching for "احمد" and finding "أحمد", "إحمد", "أحـمد" (with kashida), or "أَحْمَد" (with diacritics).
     */
    public static function getRegexPattern($text)
    {
        if (empty($text) || !is_string($text)) return $text;

        // 1. Remove diacritics and kashida from the search term itself to start clean
        $text = preg_replace('/[\x{0640}\x{064B}-\x{065F}]/u', '', $text);

        // 2. Escape special regex characters
        $text = preg_quote($text);

        // 3. Definitions
        // Range of diacritics + Kashida (Tatweel)
        // We inject this after every character to match "Clean" search vs "Decorated" DB data
        // literal chars: ـ (kashida), remaining are diacritics
        $noisePattern = '[' . pack('H*', 'd840') . pack('H*', 'd98b') . '-' . pack('H*', 'd99f') . ']*'; 
        // Note: The above pack logic might be tricky dynamically. 
        // Let's use the literal characters directly which is safer in a UTF-8 file.
        // Chars: \x{0640} (ـ) and \x{064B}-\x{065F}
        // In Regex: [ـً-ْ]* (Using the range from Fathatan to Sukun approx)
        // A safer broad range for MySQL regex: [\x{0640}\x{064B}-\x{065F}]*
        // But we must output these bytes to MySQL.
        
        $chars = mb_str_split($text);
        $pattern = '';

        foreach ($chars as $char) {
            $charChunk = $char;

            if (preg_match('/[اأإآٱ]/u', $char)) {
                $charChunk = '[اأإآٱ]';
            } elseif (preg_match('/[ىي]/u', $char)) {
                $charChunk = '[ىي]';
            } elseif (preg_match('/[ةه]/u', $char)) {
                $charChunk = '[ةه]';
            }

            // Append the char (or its variants)
            $pattern .= $charChunk;
            
            // Append optional noise (Diacritics/Kashida)
            // We use PHP unicode escape syntax \u{xxxx} to insert the actual UTF-8 characters into the string.
            // This range covers U+0640 (Tatweel) and U+064B to U+065F (Common Diacritics).
            $pattern .= "[\u{0640}\u{064B}-\u{065F}]*";
        }

        return $pattern;
    }

    /**
     * Apply a valid regex search condition to a query.
     */
    public static function wrapSearchQuery($query, $column, $term)
    {
        if (empty($term)) return $query;
        
        $pattern = self::getRegexPattern($term);
        
        // Ensure column name is safe with backticks
        $col = (str_contains($column, '.') || str_contains($column, '`')) ? $column : "`{$column}`";
        
        return $query->whereRaw("{$col} REGEXP ?", [$pattern]);
    }

    /**
     * Apply a valid regex OR search condition to a query.
     */
    public static function orWrapSearchQuery($query, $column, $term)
    {
        if (empty($term)) return $query;
        
        $pattern = self::getRegexPattern($term);
        
        // Ensure column name is safe with backticks
        $col = (str_contains($column, '.') || str_contains($column, '`')) ? $column : "`{$column}`";
        
        return $query->orWhereRaw("{$col} REGEXP ?", [$pattern]);
    }

    /**
     * Apply a normalized search condition to a related model's column.
     */
    public static function wrapHasSearchQuery($query, $relation, $column, $term)
    {
        if (empty($term)) return $query;
        
        $pattern = self::getRegexPattern($term);
        
        return $query->orWhereHas($relation, function($q) use ($column, $pattern) {
            // Ensure column name is safe with backticks
            $col = (str_contains($column, '.') || str_contains($column, '`')) ? $column : "`{$column}`";
            $q->whereRaw("{$col} REGEXP ?", [$pattern]);
        });
    }
    /**
     * Convert Western digits (0-9) to Eastern Arabic digits (٠-٩).
     */
    public static function arabicDigits($text)
    {
        if (empty($text) && !is_numeric($text)) return $text;
        
        $western = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        $eastern = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        
        return str_replace($western, $eastern, (string)$text);
    }
}
