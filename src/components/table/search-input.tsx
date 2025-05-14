import { ChangeEvent } from 'react';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Props {
  className?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClick: (s: string) => void;
  value: string;
  placeholder?: string;
}

export default function SearchInput({
  className,
  value,
  onChange,
  onClick,
  placeholder = 'Search...'
}: Props) {
  return (
    <div
      className={cn(
        'relative w-full max-w-sm rounded-md border border-input',
        className
      )}
    >
      <Input
        type="text"
        placeholder={placeholder}
        value={value || ''}
        className="w-full border-none pr-9 bg-card"
        onChange={onChange}
      />
      {value && value.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
          onClick={() => onClick('')}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Clear</span>
        </Button>
      )}
    </div>
  );
}
