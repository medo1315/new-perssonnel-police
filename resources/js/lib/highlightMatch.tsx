import React from 'react';

/**
 * Highlights matching text in the label of a select option.
 * Used across AsyncSelect and ReactSelect components.
 */
export function highlightOptionLabel(
    label: string,
    inputValue: string
): React.ReactNode {
    if (!inputValue || inputValue.length < 1) return label;

    const escaped = inputValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = label.split(regex);

    return (
        <div className="text-right">
            {parts.map((part, i) =>
                regex.test(part) ? (
                    <mark
                        key={i}
                        className="bg-yellow-200 dark:bg-yellow-500/40 text-slate-900 dark:text-slate-100 rounded-sm px-0.5 font-bold shadow-sm"
                    >
                        {part}
                    </mark>
                ) : (
                    <span key={i}>{part}</span>
                )
            )}
        </div>
    );
}
