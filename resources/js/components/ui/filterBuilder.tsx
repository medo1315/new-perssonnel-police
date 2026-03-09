import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, FilterX, SlidersHorizontal } from 'lucide-react';

export interface FilterConfig {
    label: string;
    name: string;
    type: 'select' | 'date' | 'text' | 'number';
    placeholder?: string;
    options?: SelectOption[];
    value: any;
    onChange: (value: any) => void;
    isMulti?: boolean;
}

interface FilterBuilderProps {
    filters: FilterConfig[];
}

export default function FilterBuilder({ filters }: FilterBuilderProps) {
    // Check if any filter has a value
    const hasActiveFilters = filters.some(filter => {
        if (filter.type === 'select') {
            return filter.value && filter.value !== '';
        }
        return filter.value && String(filter.value).trim() !== '';
    });

    const activeCount = filters.filter(filter => {
        if (filter.type === 'select') return filter.value && filter.value !== '';
        return filter.value && String(filter.value).trim() !== '';
    }).length;

    // Clear all filters
    const clearAllFilters = () => {
        filters.forEach(filter => {
            filter.onChange('');
        });
    };

    return (
        <div className="space-y-4">
            {/* Header row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        فلترة متقدمة
                    </h4>
                    {activeCount > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-sm">
                            {activeCount}
                        </span>
                    )}
                </div>
                {hasActiveFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clearAllFilters}
                        className="gap-1.5 h-8 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 dark:hover:text-red-300 transition-all rounded-lg"
                    >
                        <FilterX className="w-3.5 h-3.5" />
                        مسح جميع الفلاتر
                    </Button>
                )}
            </div>

            {/* Filters grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filters.map((filter, index) => (
                    <div key={index} className="min-w-0">
                        {filter.type === 'select' ? (
                            <div className="space-y-1.5">
                                <Label htmlFor={filter.name} className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${filter.value ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'} transition-colors`} />
                                    {filter.label}
                                </Label>
                                <ReactSelect
                                    options={filter.options || []}
                                    placeholder={filter.placeholder || filter.label}
                                    className="w-full"
                                    value={filter.value}
                                    onChange={(newValue) => {
                                        filter.onChange(newValue);
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <Label htmlFor={filter.name} className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${filter.value && String(filter.value).trim() ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'} transition-colors`} />
                                    {filter.label}
                                </Label>
                                <div className="relative">
                                    <Input
                                        id={filter.name}
                                        type={filter.type}
                                        name={filter.name}
                                        value={filter.value}
                                        onChange={(e) => filter.onChange(e.target.value)}
                                        className="pl-8 h-10 rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 transition-all"
                                        placeholder={filter.placeholder || filter.label}
                                    />
                                    {filter.value && String(filter.value).trim() !== '' && (
                                        <button
                                            type="button"
                                            onClick={() => filter.onChange('')}
                                            className="absolute left-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md bg-slate-100 hover:bg-red-100 dark:bg-slate-700 dark:hover:bg-red-900/50 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 flex items-center justify-center transition-all duration-150"
                                            title="مسح"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}