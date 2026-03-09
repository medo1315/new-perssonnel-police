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
                ? isDarkMode ? '#3b82f6' : '#3b82f6'
                : isDarkMode ? '#475569' : '#e2e8f0',
            backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc',
            color: isDarkMode ? '#f1f5f9' : '#1e293b',
            boxShadow: state.isFocused
                ? isDarkMode ? '0 0 0 2px rgba(59, 130, 246, 0.3)' : '0 0 0 2px rgba(59, 130, 246, 0.2)'
                : '0 1px 2px 0 rgb(0 0 0 / 0.05)',
            cursor: isDisabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
                borderColor: isDarkMode ? '#60a5fa' : '#93c5fd',
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            },
            opacity: isDisabled ? 0.5 : 1,
        }),
        menu: (provided) => ({
            ...provided,
            borderRadius: '0.75rem',
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            border: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0',
            boxShadow: isDarkMode
                ? '0 10px 25px -5px rgb(0 0 0 / 0.4), 0 8px 10px -6px rgb(0 0 0 / 0.3)'
                : '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.05)',
            overflow: 'hidden',
            zIndex: 99999,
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
                ? isDarkMode ? '#2563eb' : '#3b82f6'
                : state.isFocused
                    ? isDarkMode ? '#334155' : '#eff6ff'
                    : 'transparent',
            color: state.isSelected
                ? '#ffffff'
                : isDarkMode ? '#e2e8f0' : '#1e293b',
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
            color: isDarkMode ? '#f1f5f9' : '#1e293b',
            fontSize: '0.875rem',
        }),
        multiValue: (provided) => ({
            ...provided,
            backgroundColor: isDarkMode ? '#334155' : '#dbeafe',
            borderRadius: '0.5rem',
            border: isDarkMode ? '1px solid #475569' : '1px solid #bfdbfe',
        }),
        multiValueLabel: (provided) => ({
            ...provided,
            color: isDarkMode ? '#e2e8f0' : '#1e40af',
            fontSize: '0.8rem',
            fontWeight: '500',
            padding: '2px 6px',
        }),
        multiValueRemove: (provided) => ({
            ...provided,
            color: isDarkMode ? '#94a3b8' : '#3b82f6',
            borderRadius: '0 0.5rem 0.5rem 0',
            '&:hover': {
                backgroundColor: isDarkMode ? '#ef4444' : '#fecaca',
                color: isDarkMode ? '#ffffff' : '#dc2626',
            },
        }),
        placeholder: (provided) => ({
            ...provided,
            color: isDarkMode ? '#64748b' : '#94a3b8',
            fontSize: '0.875rem',
        }),
        input: (provided) => ({
            ...provided,
            color: isDarkMode ? '#f1f5f9' : '#1e293b',
        }),
        dropdownIndicator: (provided, state) => ({
            ...provided,
            color: state.isFocused
                ? isDarkMode ? '#60a5fa' : '#3b82f6'
                : isDarkMode ? '#64748b' : '#94a3b8',
            padding: '6px',
            transition: 'all 0.2s ease',
            '&:hover': {
                color: isDarkMode ? '#93c5fd' : '#2563eb',
            },
        }),
        clearIndicator: (provided) => ({
            ...provided,
            color: isDarkMode ? '#64748b' : '#94a3b8',
            padding: '6px',
            borderRadius: '0.375rem',
            transition: 'all 0.2s ease',
            '&:hover': {
                color: isDarkMode ? '#f87171' : '#ef4444',
                backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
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
