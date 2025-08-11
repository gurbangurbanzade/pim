import * as React from 'react';

import { cn } from '@/lib/utils';

import ClearIcon from '../icons/clear-icon';
import ErrorIcon from '../icons/error-icon';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  leftIcon?: React.ReactNode;
  error?: boolean;
  wrapperClassName?: string;
  clearable?: boolean;
};

function formatNumber(input: string): string {
  if (!input) return '';

  const [intPart, decimalPart] = input.split(',');

  const limitedIntPart = intPart.slice(0, 12);

  const formattedInt = limitedIntPart
    .replace(/\D/g, '')
    .replace(/^0+(?!$)/, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const limitedDecimalPart = decimalPart?.slice(0, 2);

  return limitedDecimalPart != null
    ? `${formattedInt},${limitedDecimalPart}`
    : formattedInt;
}

function unformatNumber(input: string): string {
  return input.replace(/\./g, '').replace(',', '.');
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      wrapperClassName,
      clearable,
      className,
      type,
      leftIcon,
      error,
      onChange,
      ...props
    },
    ref
  ) => {
    const [localValue, setLocalValue] = React.useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;

      if (type === 'price') {
        const allowed = raw.replace(/[^\d,]/g, '');
        const formatted = formatNumber(allowed);
        setLocalValue(formatted);

        const rawNumber = unformatNumber(formatted);
        const numericValue = parseFloat(rawNumber);
        if (isNaN(numericValue) || numericValue <= 999999999999.99) {
          onChange?.({
            ...e,
            target: {
              ...e.target,
              value: rawNumber
            }
          });
        }
      } else {
        onChange?.(e);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (
        (type === 'number' || type === 'price') &&
        ['e', 'E', '+', '-'].includes(e.key)
      ) {
        e.preventDefault();
      }

      props.onKeyDown?.(e);
    };

    React.useEffect(() => {
      if (type === 'price') {
        const val = props.value?.toString() ?? '';
        const formatted = formatNumber(val.replace('.', ','));
        setLocalValue(formatted);
      }
    }, [props.value, type]);

    return (
      <div className={cn('relative w-full h-fit', wrapperClassName)}>
        {leftIcon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2">
            {leftIcon}
          </span>
        )}
        <input
          type={type === 'price' ? 'text' : type}
          inputMode={type === 'price' ? 'decimal' : undefined}
          onKeyDown={handleKeyDown}
          className={cn(
            `flex h-9 w-full rounded-[3px] border border-input bg-transparent px-3 ${
              leftIcon ? 'ps-[38px]' : ''
            } py-1 shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-steelMuted placeholder:font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6F42C1] disabled:cursor-not-allowed disabled:opacity-50 text-[12px] font-[500]`,
            error
              ? 'border-red-500 focus-visible:ring-transparent'
              : 'border-input',
            leftIcon && 'pl-[38px]',
            !leftIcon && 'pr-[24px]',
            className
          )}
          ref={ref}
          {...props}
          value={type === 'price' ? localValue : props.value}
          onChange={handleChange}
        />
        {clearable && props.value && (
          <button
            type="button"
            className="absolute right-[9px] top-1/2 -translate-y-1/2"
            onClick={() => {
              onChange?.({
                target: { value: '' }
              } as React.ChangeEvent<HTMLInputElement>);
              setLocalValue('');
            }}>
            <ClearIcon />
          </button>
        )}
        {error && (
          <span className="absolute right-[11px] top-1/2 -translate-y-1/2">
            <ErrorIcon />
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
