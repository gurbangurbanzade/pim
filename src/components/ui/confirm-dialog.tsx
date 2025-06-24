'use client';

import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { InfoIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from './button';

type ConfirmDialogProps = {
  open: any;
  onOpenChange: (open: boolean) => void;
  onConfirm: any;
  title?: string;
  subTitle?: string;
  description?: string;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  subTitle,
  description
}: ConfirmDialogProps) {
  const tCommon = useTranslations('common');
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-[#ECECF0B2]" />

        <AlertDialog.Content className="fixed top-1/2 left-1/2 max-w-[480px] w-full -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white shadow-xl">
          <div className="flex justify-between items-center h-16 border-b border-[#D9D9D9] px-6">
            <div className="text-[#071B3B] text-[16px] font-semibold">
              {title}
            </div>
            <AlertDialog.Cancel asChild>
              <button className="text-gray-500 hover:text-gray-700">
                <XIcon />
              </button>
            </AlertDialog.Cancel>
          </div>

          <div className="flex flex-col items-center text-center border-b border-[#D9D9D9] py-6 px-8">
            <div className="bg-[#FF9313] p-3 rounded-full">
              <InfoIcon color="#FFFFFF" />
            </div>

            <AlertDialog.Title className="font-semibold text-[16px] mt-6">
              {subTitle}
            </AlertDialog.Title>

            <AlertDialog.Description className="mt-3 text-[14px] font-normal">
              {description}
            </AlertDialog.Description>
          </div>

          <div className="flex justify-end gap-x-4 bg-[#FBFBFF] py-3 px-6 rounded-full">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">{tCommon('actions.cancel')}</Button>
            </AlertDialog.Cancel>

            <AlertDialog.Action asChild onClick={onConfirm}>
              <Button variant="destructive">
                {tCommon('actions.confirm')}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
