'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';

import { cn } from '@/lib/utils';
import { useResizeObserver } from '@/hooks/use-resize-observer';

interface Option {
  label: string;
  value: string | number;
  disabled?: boolean;
}

interface AutocompleteSelectProps {
  name: string;
  label?: string;
  defaultOptions?: Option[];
  fetchOptions: (query: string) => Promise<Option[]>;
  placeholder?: string;
  disabled?: boolean;
  defaultValue?: string | number | (string | number)[];
  className?: string;
  multi?: boolean;
  chips?: boolean;
  onValueChange?: (values: (string | number)[] | string | number) => void;
  leftIcon?: React.ReactNode;
  error?: boolean;
}

const AutocompleteSelect: React.FC<AutocompleteSelectProps> = ({
  name,
  label,
  defaultOptions = [],
  fetchOptions,
  placeholder,
  disabled = false,
  defaultValue = '',
  className = '',
  multi = false,
  chips = true,
  onValueChange,
  leftIcon = null,
  error = false
}) => {
  const t = useTranslations('ui.select');
  const { control } = useFormContext();
  const [inputValue, setInputValue] = useState(
    typeof defaultValue === 'string' ? defaultValue : ''
  );
  const [options, setOptions] = useState<Option[]>(defaultOptions);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { ref: inputWrapperRef, height: inputWrapperHeight } =
    useResizeObserver<HTMLDivElement>();
  const [allOptions, setAllOptions] = useState<Option[]>(defaultOptions);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const fetch = (query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) {
      setLoading(false);
      setOptions(defaultOptions);
      setShowDropdown(defaultOptions.length > 0);
      return;
    }
    setLoading(true);
    setShowDropdown(true);
    debounceRef.current = setTimeout(async () => {
      const result = await fetchOptions(query);
      setOptions(result);
      setLoading(false);
    }, 300);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    setAllOptions(prev => {
      const existingValues = new Set(prev.map(opt => opt.value));
      const newUniqueOptions = options.filter(
        opt => !existingValues.has(opt.value)
      );
      return [...prev, ...newUniqueOptions];
    });
  }, [options]);

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={
        multi ? (Array.isArray(defaultValue) ? defaultValue : []) : ''
      }
      render={({ field }) => {
        const selectedValues = multi
          ? (field.value as (string | number)[])
          : [field.value];

        const handleSelect = (val: string | number) => {
          if (multi) {
            if (!selectedValues.includes(val)) {
              field.onChange([...selectedValues, val]);
              onValueChange?.([...selectedValues, val]);
            } else {
              field.onChange(selectedValues.filter(v => v !== val));
              onValueChange?.(selectedValues.filter(v => v !== val));
            }
            setInputValue('');
            fetch('');
          } else {
            field.onChange(val);
            onValueChange?.(val);
            setInputValue(options.find(o => o.value === val)?.label || '');
            setShowDropdown(false);
          }
        };

        const handleRemove = (val: string | number) => {
          if (multi) {
            field.onChange(selectedValues.filter(v => v !== val));
          }
        };

        return (
          <div
            ref={ref}
            className={cn('relative grid gap-x-1.5 gap-y-3', className)}>
            {label && (
              <label className="text-[12px] font-[700] leading-none pt-2">
                {label}
              </label>
            )}
            <div
              ref={inputWrapperRef}
              className={cn(
                'relative flex flex-wrap gap-1 w-full items-center border border-input rounded-[3px] px-3 py-2',
                disabled && 'bg-[#F9F9F9] text-gray pointer-events-none',
                showDropdown && !error && 'border-[#6F42C1]',
                error && 'border-red-500' // Add error styling
              )}>
              {multi &&
                chips &&
                selectedValues.map(val => {
                  const selectedOption = allOptions.find(o => o.value === val);
                  return (
                    <div
                      key={val}
                      className="flex items-center gap-1 px-2 py-0.5 bg-accent text-accent-foreground rounded-[3px] text-xs">
                      {selectedOption?.label || val}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => handleRemove(val)}
                      />
                    </div>
                  );
                })}
              {leftIcon && (
                <span className="absolute left-4 top-1/2 -translate-y-1/2">
                  {leftIcon}
                </span>
              )}
              <input
                id="autocomplete-input"
                autoComplete="off"
                value={inputValue}
                onChange={e => {
                  const val = e.target.value;
                  setInputValue(val);
                  fetch(val);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder={placeholder || t('placeholder')}
                disabled={disabled}
                className={cn(
                  'flex-1 min-w-[100px] bg-transparent  outline-none placeholder:text-steelMuted placeholder:font-medium text-[12px] font-[500] ',
                  leftIcon && 'ps-[30px]'
                )}
              />
              <label htmlFor="autocomplete-input" className="absolute right-3">
                <ChevronDown
                  className={cn('h-4 w-4 text-[#949494] transition-all')}
                  onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowDropdown(prev => !prev);
                  }}
                />
              </label>
            </div>

            {showDropdown && (
              <ul
                className={cn(
                  'absolute z-50 mt-1 w-full rounded-md border bg-white max-h-64 overflow-y-auto shadow'
                )}
                style={{
                  top: inputWrapperHeight + (label ? 50 : 20)
                }}>
                {loading ? (
                  <li className="px-3 py-2 text-sm text-gray">
                    {t('loading')} ...
                  </li>
                ) : options.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-gray">
                    {t('noOptions')}
                  </li>
                ) : (
                  options.map(option => {
                    const isSelected = selectedValues.includes(option.value);
                    return (
                      <li
                        key={option.value}
                        onClick={() => {
                          if (option.disabled) return;
                          handleSelect(option.value);
                        }}
                        className={cn(
                          'flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground ',
                          option.disabled && 'opacity-50 pointer-events-none',
                          isSelected && 'bg-accent'
                        )}>
                        {option.label}
                        {isSelected && <Check className="h-4 w-4" />}
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>
        );
      }}
    />
  );
};

export default AutocompleteSelect;
