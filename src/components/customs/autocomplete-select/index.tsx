'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller, useFormContext } from 'react-hook-form';

import { cn } from '@/lib/utils';

interface Option {
  label: string;
  value: string;
  disabled?: boolean;
}

interface AutocompleteSelectProps {
  name: string;
  label?: string;
  defaultOptions?: Option[];
  fetchOptions: (query: string) => Promise<Option[]>;
  placeholder?: string;
  disabled?: boolean;
  defaultValue?: string;
  className?: string;
}

const AutocompleteSelect: React.FC<AutocompleteSelectProps> = ({
  name,
  label,
  defaultOptions = [],
  fetchOptions,
  placeholder,
  disabled = false,
  defaultValue = '',
  className = ''
}) => {
  const t = useTranslations('ui.select');
  const { control } = useFormContext();
  const [inputValue, setInputValue] = useState(defaultValue);
  const [options, setOptions] = useState<Option[]>(defaultOptions);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(defaultOptions.length > 0);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const fetch = (query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 3) {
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

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div
          ref={ref}
          className={cn('relative grid gap-x-1.5 gap-y-4', className)}>
          {label && (
            <label className="text-sm font-medium leading-none">{label}</label>
          )}
          <div
            className={cn(
              `relative flex w-full items-center justify-between border border-input bg-transparent text-sm rounded-md focus-within:ring-1 focus-within:ring-ring`,
              disabled && 'bg-[#F9F9F9] text-gray pointer-events-none'
            )}>
            <input
              id="autocomplete-input"
              autoComplete="off"
              value={inputValue}
              onChange={e => {
                const val = e.target.value;
                setInputValue(val);
                fetch(val);
              }}
              onFocus={() => {
                if (inputValue.length >= 3) setShowDropdown(true);
              }}
              placeholder={placeholder || t('placeholder')}
              disabled={disabled}
              className="w-full bg-transparent py-2 px-4 outline-none text-sm rounded-md placeholder:text-muted-foreground"
            />
            <label htmlFor="autocomplete-input" className="absolute right-4">
              <ChevronDown className="h-4 w-4 text-[#949494]" />
            </label>
          </div>

          {showDropdown && (
            <ul
              className={cn(
                'absolute z-50  mt-1 w-full rounded-md border bg-white max-h-64 overflow-y-auto shadow',
                label ? 'top-[72px]' : 'top-[40px]'
              )}>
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
                  const isSelected = field.value === option.value;
                  return (
                    <li
                      key={option.value}
                      onClick={() => {
                        if (option.disabled) return;
                        field.onChange(option.value);
                        setInputValue(option.label);
                        setShowDropdown(false);
                      }}
                      className={cn(
                        'flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-md',
                        option.disabled && 'opacity-50 pointer-events-none'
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
      )}
    />
  );
};

export default AutocompleteSelect;
