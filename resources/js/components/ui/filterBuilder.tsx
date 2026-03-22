import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, FilterX, SlidersHorizontal } from 'lucide-react';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';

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

            {/* Filters Row */}
            <div className="flex flex-wrap lg:flex-nowrap items-end gap-3 w-full">
                {filters.map((filter, index) => (
                    <div key={index} className="flex-1 min-w-[180px] lg:min-w-0">
                        {filter.type === 'select' ? (
                            <div className="space-y-1.5">
                                <Label htmlFor={filter.name} className="text-[12px] font-bold text-slate-600 dark:text-slate-300 mr-1 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${filter.value && (Array.isArray(filter.value) ? filter.value.length > 0 : filter.value !== '') ? 'bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'bg-slate-300 dark:bg-slate-700'} transition-all`} />
                                    {filter.label}
                                </Label>
                                <ReactSelect
                                    options={filter.options || []}
                                    placeholder={filter.placeholder || filter.label}
                                    className="w-full text-sm"
                                    value={filter.value}
                                    isMulti={filter.isMulti}
                                    onChange={(newValue) => {
                                        filter.onChange(newValue);
                                    }}
                                    styles={{
                                        control: (base: any, state: any) => ({
                                            ...base,
                                            minHeight: '38px',
                                            height: filter.isMulti && Array.isArray(filter.value) && filter.value.length > 0 ? 'auto' : '38px',
                                            borderRadius: '0.65rem',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            backgroundColor: state.isFocused ? 'white' : '#f8fafc',
                                            borderColor: state.isFocused ? '#3b82f6' : '#e2e8f0',
                                            boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : 'none',
                                            '&:hover': {
                                                borderColor: '#3b82f6'
                                            }
                                        }),
                                        valueContainer: (base: any) => ({
                                            ...base,
                                            padding: '0 10px',
                                        }),
                                        indicatorsContainer: (base: any) => ({
                                            ...base,
                                            height: '36px',
                                        }),
                                        option: (base: any, state: any) => ({
                                            ...base,
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            padding: '6px 12px',
                                            backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#eff6ff' : 'transparent',
                                            color: state.isSelected ? 'white' : '#1e293b',
                                        }),
                                        multiValue: (base: any) => ({
                                            ...base,
                                            backgroundColor: '#dbeafe',
                                            borderRadius: '6px',
                                            margin: '2px',
                                        }),
                                        multiValueLabel: (base: any) => ({
                                            ...base,
                                            color: '#1e40af',
                                            fontSize: '11px',
                                            padding: '0 6px',
                                            fontWeight: '700',
                                        }),
                                        multiValueRemove: (base: any) => ({
                                            ...base,
                                            color: '#1e40af',
                                            '&:hover': {
                                                backgroundColor: '#bfdbfe',
                                                color: '#1e3a8a',
                                            }
                                        })
                                    }}
                                />
                            </div>
                        ) : filter.type === 'date' ? (
                            <div className="space-y-1.5">
                                <Label htmlFor={filter.name} className="text-[12px] font-bold text-slate-600 dark:text-slate-300 mr-1 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${filter.value && String(filter.value).trim() ? 'bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'bg-slate-300 dark:bg-slate-700'} transition-all`} />
                                    {filter.label}
                                </Label>
                                <MyDatePicker
                                    value={filter.value}
                                    onChange={filter.onChange}
                                    placeholder={filter.placeholder || filter.label}
                                    className="h-[38px]"
                                />
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <Label htmlFor={filter.name} className="text-[12px] font-bold text-slate-600 dark:text-slate-300 mr-1 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${filter.value && String(filter.value).trim() ? 'bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'bg-slate-300 dark:bg-slate-700'} transition-all`} />
                                    {filter.label}
                                </Label>
                                <div className="relative">
                                    <Input
                                        id={filter.name}
                                        type={filter.type}
                                        name={filter.name}
                                        value={filter.value}
                                        onChange={(e) => filter.onChange(e.target.value)}
                                        className="pl-8 h-[38px] text-[13px] rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:bg-white transition-all font-bold placeholder:font-normal placeholder:text-slate-400 shadow-none border"
                                        placeholder={filter.placeholder || filter.label}
                                    />
                                    {filter.value && String(filter.value).trim() !== '' && (
                                        <button
                                            type="button"
                                            onClick={() => filter.onChange('')}
                                            className="absolute left-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition-all shadow-sm border border-slate-100"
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