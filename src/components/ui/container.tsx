import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const Container = ({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) => {
  return (
    <div
      className={cn(
        'ps-[10px] pe-[10px] max-w-9xl mx-auto w-full ',
        className
      )}>
      {children}
    </div>
  );
};

export default Container;
