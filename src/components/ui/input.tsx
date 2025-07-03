import * as React from 'react';

import { cn } from '@/lib/utils';

import SearchIcon from '../icons/search-icon';

type InputProps = React.ComponentProps<'input'> & {
  searchIcon?: boolean;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, searchIcon, ...props }, ref) => {
    return (
      <div className="relative">
        {searchIcon && (
          <SearchIcon className="absolute top-[50%] left-[16px] translate-y-[-50%]" />
        )}
        <input
          type={type}
          className={cn(
            `flex h-9 w-full rounded-[3px] border border-input bg-transparent px-3 ${searchIcon ? 'ps-[38px]' : ''} py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6F42C1] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm`,
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
