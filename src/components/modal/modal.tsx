import React from 'react';

import { cn } from '@/lib/utils';

import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '../ui/dialog';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  showCloseButton?: boolean;
  className?: string;
}

const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  showCloseButton,
  className
}: ModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('sm:max-w-[425px]', className || '')}>
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        )}
        <div className="py-4">{children}</div>

        <DialogFooter>
          {footer ||
            (showCloseButton && (
              <Button variant={'outline'} onClick={() => onOpenChange(false)}>
                Kapat
              </Button>
            ))}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
export default Modal;
