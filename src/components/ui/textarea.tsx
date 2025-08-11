import * as React from 'react';

import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<'textarea'>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        `flex h-9 w-full rounded-[3px] border border-input bg-transparent px-3  py-2 shadow-sm  transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-steelMuted placeholder:font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#6F42C1] disabled:cursor-not-allowed disabled:opacity-50 text-[12px] font-[500]`,
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
