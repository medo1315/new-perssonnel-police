import { useState, useEffect } from 'react';
import Select, { type Props as SelectProps, type StylesConfig, type GroupBase } from 'react-select';
import { highlightOptionLabel } from '@/lib/highlightMatch';

export interface SelectOption {
    value: string;
    label: string;
    isDisabled?: boolean;
}

interface ReactSelectProps extends Omit<SelectProps<SelectOption, boolean, GroupBase<SelectOption>>, 'onChange' | 'value'> {
    value?: string | string[];
    onChange?: (value: any) => void;
    options: SelectOption[];
    isMulti?: boolean;
    placeholder?: string;
    isDisabled?: boolean;
    className?: string;
    menuPortalTarget?: HTMLElement | null;
}

export function ReactSelect({
    value,
    onChange,
    options,
    isMulti = false,
    placeholder = 'اختر...',
    isDisabled = false,
    className = '',
    menuPortalTarget = typeof document !== 'undefined' ? document.body : null,
    ...props
}: ReactSelectProps) {
    let selectedOption: any = null;
    if (isMulti) {
        const valuesArray = Array.isArray(value) ? value : (value ? [String(value)] : []);
        selectedOption = options.filter(opt => valuesArray.map(String).includes(String(opt.value)));
    } else {
        selectedOption = options.find(opt => String(opt.value) === String(value)) || null;
    }

    // Monitor Dark Mode changes
    const [isDarkMode, setIsDarkMode] = useState(
        typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
    );

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });

        return () => observer.disconnect();
    }, []);

    const customStyles: StylesConfig<SelectOption, boolean, GroupBase<SelectOption>> = {
        control: (provided, state) => ({
            ...provided,
            minHeight: '40px',
            borderRadius: '0.75rem',
            borderWidth: '1px',
            borderColor: state.isFocused
                ? 'hsl(var(--ring))'
                : 'hsl(var(--input))',
            backgroundColor: isDarkMode ? 'hsl(var(--background))' : 'white',
            color: 'hsl(var(--foreground))',
            boxShadow: state.isFocused
                ? '0 0 0 1px hsl(var(--ring))'
                : 'none',
            cursor: isDisabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
                borderColor: 'hsl(var(--ring))',
            },
            opacity: isDisabled ? 0.5 : 1,
        }),
        menu: (provided) => ({
            ...provided,
            borderRadius: 'var(--radius, 8px)',
            backgroundColor: isDarkMode ? 'hsl(var(--card))' : '#ecececff',
            // border: '1px solid hsl(var(--border))',
            border: '1px solid #d9dbdfff',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            color: 'hsl(var(--popover-foreground))',
            zIndex: 9999,
            pointerEvents: 'auto',
        }),
        menuList: (provided) => ({
            ...provided,
            padding: '4px',
            backgroundColor: 'transparent',
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isSelected
                ? 'hsl(var(--primary))'
                : state.isFocused
                    ? isDarkMode ? 'hsl(var(--accent))' : 'hsl(var(--accent))'
                    : 'transparent',
            color: state.isSelected
                ? 'hsl(var(--primary-foreground))'
                : 'hsl(var(--foreground))',
            cursor: 'pointer',
            borderRadius: '0.5rem',
            padding: '8px 12px',
            margin: '2px 0',
            fontSize: '0.875rem',
            fontWeight: state.isSelected ? '600' : '400',
            transition: 'all 0.15s ease',
            '&:active': {
                backgroundColor: isDarkMode ? '#1d4ed8' : '#2563eb',
                color: '#ffffff',
            },
        }),
        singleValue: (provided) => ({
            ...provided,
            color: 'hsl(var(--foreground))',
        }),
        multiValue: (provided) => ({
            ...provided,
            backgroundColor: isDarkMode ? 'hsl(var(--accent))' : 'hsl(var(--secondary))',
            borderRadius: 'calc(var(--radius, 8px) - 4px)',
        }),
        multiValueLabel: (provided) => ({
            ...provided,
            color: 'hsl(var(--foreground))',
        }),
        multiValueRemove: (provided) => ({
            ...provided,
            color: 'hsl(var(--muted-foreground))',
            '&:hover': {
                backgroundColor: 'hsl(var(--destructive))',
                color: 'hsl(var(--destructive-foreground))',
                borderRadius: '0 calc(var(--radius, 8px) - 4px) calc(var(--radius, 8px) - 4px) 0',
            },
        }),
        placeholder: (provided) => ({
            ...provided,
            color: 'hsl(var(--muted-foreground))',
        }),
        input: (provided) => ({
            ...provided,
            color: 'hsl(var(--foreground))',
        }),
        dropdownIndicator: (provided, state) => ({
            ...provided,
            color: 'hsl(var(--muted-foreground))',
            '&:hover': {
                color: 'hsl(var(--foreground))',
            },
        }),
        clearIndicator: (provided) => ({
            ...provided,
            color: 'hsl(var(--muted-foreground))',
            '&:hover': {
                color: 'hsl(var(--foreground))',
            },
        }),
        indicatorSeparator: () => ({
            display: 'none',
        }),
        menuPortal: (provided) => ({
            ...provided,
            zIndex: 99999,
            pointerEvents: 'auto',
        }),
        noOptionsMessage: (provided) => ({
            ...provided,
            color: isDarkMode ? '#64748b' : '#94a3b8',
            fontSize: '0.875rem',
        }),
        loadingMessage: (provided) => ({
            ...provided,
            color: isDarkMode ? '#64748b' : '#94a3b8',
            fontSize: '0.875rem',
        }),
    };

    // Merge customStyles with any styles passed via props
    const mergedStyles: StylesConfig<SelectOption, boolean, GroupBase<SelectOption>> = {
        ...customStyles,
        ...Object.fromEntries(
            Object.entries(props.styles || {}).map(([key, func]) => [
                key,
                (provided: any, state: any) => {
                    const base = (customStyles as any)[key]
                        ? (customStyles as any)[key](provided, state)
                        : provided;
                    return (func as any)(base, state);
                }
            ])
        )
    };

    return (
        <Select
            {...props}
            isMulti={isMulti}
            value={selectedOption}
            onChange={(newValue: any) => {
                if (onChange) {
                    if (isMulti) {
                        onChange(newValue ? newValue.map((opt: any) => opt.value) : []);
                    } else {
                        onChange(newValue?.value || '');
                    }
                }
            }}
            options={options}
            styles={mergedStyles}
            placeholder={placeholder}
            className={className}
            classNamePrefix="react-select"
            isDisabled={isDisabled}
            isRtl={true}
            noOptionsMessage={() => 'لا توجد خيارات'}
            loadingMessage={() => 'جاري التحميل...'}
            isSearchable={true}
            menuPortalTarget={menuPortalTarget}
            menuPosition={props.menuPosition || (menuPortalTarget ? "fixed" : "absolute")}
            menuPlacement="auto"
            isClearable={true}
            formatOptionLabel={(option: SelectOption, { inputValue }) =>
                highlightOptionLabel(option.label, inputValue || '')
            }
        />
    );
}
