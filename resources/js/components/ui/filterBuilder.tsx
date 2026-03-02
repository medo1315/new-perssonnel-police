import { ReactSelect, type SelectOption } from '@/components/ui/react-select-wrapper';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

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
    return (
        <>
            <div className="flex flex-row items-center justify-between gap-4 mb-4 flex-wrap">
                {filters.map((filter, index) => (
                    <div key={index} className="flex-1 min-w-[200px]">
                        {filter.type === 'select' ? (
                            <div className="space-y-2">
                                <Label htmlFor={filter.name} className="text-base text-slate-700 dark:text-slate-200">
                                    {filter.label}
                                </Label>
                                <ReactSelect
                                    options={filter.options || []}
                                    placeholder={filter.placeholder || filter.label}
                                    className="mt-2 w-full"
                                    value={filter.value}
                                    onChange={(newValue) => {
                                        filter.onChange(newValue);
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label htmlFor={filter.name} className="text-base text-slate-700 dark:text-slate-200">
                                    {filter.label}
                                </Label>
                                <Input
                                    id={filter.name}
                                    type={filter.type}
                                    name={filter.name}
                                    value={filter.value}
                                    onChange={(e) => filter.onChange(e.target.value)}
                                    className="mt-2 flex-1"
                                    placeholder={filter.placeholder || filter.label}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}