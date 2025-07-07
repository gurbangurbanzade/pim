import * as React from 'react';

import { cn } from '@/lib/utils';

import ClearIcon from '../icons/clear-icon';
import ErrorIcon from '../icons/error-icon';
import SearchIcon from '../icons/search-icon';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  leftIcon?: React.ReactNode;
  error?: boolean;
  wrapperClassName?: string;
  clearable?: boolean;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { wrapperClassName, clearable, className, type, leftIcon, error, ...props },
    ref
  ) => {
    const value = props.value;
    return (
      <div className={cn('relative w-full', wrapperClassName)}>
        {leftIcon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 ">
            {leftIcon}
          </span>
        )}
        <input
          type={type}
          className={cn(
            `flex h-9 w-full rounded-[3px] border border-input bg-transparent px-3 ${leftIcon ? 'ps-[38px]' : ''} py-1   shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6F42C1] disabled:cursor-not-allowed disabled:opacity-50 text-[12px] font-[500]`,

            error
              ? 'border-red-500 focus-visible:ring-red-500'
              : 'border-input',
            leftIcon && 'pl-[38px]',
            !leftIcon && 'pr-[24px]',
            className
          )}
          ref={ref}
          {...props}
        />
        {clearable && value && (
          <button
            type="button"
            className="absolute right-[9px] top-1/2 -translate-y-1/2 "
            onClick={() => {
              if (props.onChange) {
                props.onChange({
                  target: { value: '' }
                } as React.ChangeEvent<HTMLInputElement>);
              }
            }}>
            <ClearIcon />
          </button>
        )}
        {error && (
          <span className="absolute right-[11px] top-1/2 -translate-y-1/2 ">
            <ErrorIcon />
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
