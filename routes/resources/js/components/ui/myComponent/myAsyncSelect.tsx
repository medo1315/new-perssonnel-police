import AsyncSelect from 'react-select/async';
import { Label } from '@/components/ui/label';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import 'react-select/base';

interface OptionType {
    value: any;
    label: string;
}

interface MyAsyncSelectProps {
    placeholder?: string;
    className?: string;
    label?: string;
    name?: string;
    value?: any;
    onChange?: (value: any) => void;
    loadOptions: (inputValue: string, callback: (options: OptionType[]) => void) => void;
    isDisabled?: boolean;
    defaultOptions?: boolean | OptionType[];
    isMulti?: boolean;
}

const selectStyles = {
    control: (base: any, state: any) => ({
        ...base,
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem',
        boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : 'none',
        backgroundColor: '#ffffff',
        minHeight: '36px',
        '&:hover': {
            borderColor: '#d1d5db',
        },
    }),
    option: (base: any, state: any) => ({
        ...base,
        backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#f3f4f6' : '#ffffff',
        color: state.isSelected ? '#ffffff' : '#000000',
        padding: '8px 12px',
        cursor: 'pointer',
        borderBottom: '1px solid #cfcfcfff',
        '&:last-child': {
            borderBottom: 'none',
        },
        '&:active': {
            backgroundColor: '#3b82f6',
        },
    }),
    menu: (base: any) => ({
        ...base,
        borderRadius: '0.5rem',
        border: '1px solid #d9dbdfff',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        zIndex: 9999,
        pointerEvents: 'auto',
    }),
    menuList: (base: any) => ({
        ...base,
        maxHeight: '240px',
    }),
    clearIndicator: (base: any) => ({
        ...base,
        color: '#9ca3af',
        padding: '4px',
        cursor: 'pointer',
        '&:hover': {
            color: '#ef4444',
        },
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        color: '#9ca3af',
        padding: '4px',
        '&:hover': {
            color: '#6b7280',
        },
    }),
    indicatorSeparator: (base: any) => ({
        ...base,
        backgroundColor: '#e5e7eb',
    }),
    menuPortal: (base: any) => ({
        ...base,
        zIndex: 9999,
        pointerEvents: 'auto',
    }),
};

export default function MyAsyncSelect({
    placeholder = "ابحث...",
    className = "",
    label = "",
    name = "",
    value,
    onChange,
    loadOptions,
    isDisabled = false,
    defaultOptions = true,
    isMulti = false,
}: MyAsyncSelectProps) {
    return (
        <div className="w-full">
            {label && <Label htmlFor="select" className="mb-2">{label}</Label>}
            <AsyncSelect
                name={name}
                placeholder={placeholder}
                styles={selectStyles}
                className={className}
                value={value}
                onChange={onChange}
                loadOptions={loadOptions}
                isDisabled={isDisabled}
                isClearable={true}
                defaultOptions={defaultOptions}
                cacheOptions
                isMulti={isMulti}
                formatOptionLabel={(option: OptionType, { inputValue }) =>
                    highlightOptionLabel(option.label, inputValue || '')
                }
                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                menuPosition="fixed"
                isRtl={true}
            />
        </div>
    );
}
