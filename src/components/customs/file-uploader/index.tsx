'use client';

import React, { useRef, useState } from 'react';
import { FileIcon, ImageIcon, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle
} from '@/components/ui/dialog';
import XIcon from '@/components/icons/x-icon';

type MediaType = 'image' | 'file';

type Props = {
  type: MediaType;
  value?: File | string | null;
  onChange: (file: File | null) => void;
};

export default function MediaUploader({ type, value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const tCommon = useTranslations('common');
  const tUi = useTranslations('ui');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onChange(file);
  };

  const getFilename = (): string => {
    if (!value) return '';
    if (value instanceof File) return value.name;
    try {
      const urlParts = value.split('/');
      return decodeURIComponent(urlParts[urlParts.length - 1]);
    } catch {
      return 'Dosya';
    }
  };

  const getTruncatedName = (name: string, maxLength = 20) => {
    if (name.length <= maxLength) return name;

    const lastDotIndex = name.lastIndexOf('.');
    if (
      lastDotIndex === -1 ||
      lastDotIndex === 0 ||
      lastDotIndex >= name.length - 1
    ) {
      return name.slice(0, maxLength - 3) + '...';
    }

    const nameWithoutExt = name.slice(0, lastDotIndex);
    const ext = name.slice(lastDotIndex);

    const visibleChars = maxLength - ext.length - 3;
    return nameWithoutExt.slice(0, visibleChars) + '...' + ext;
  };

  const openFile = () => {
    if (!value) return;
    if (typeof value === 'string') {
      if (type === 'image') {
        setPreviewOpen(true);
      } else {
        window.open(value, '_blank');
      }
    } else {
      const url = URL.createObjectURL(value);
      if (type === 'image') {
        setPreviewOpen(true);
      } else {
        window.open(url, '_blank');
      }
    }
  };

  return (
    <div className="space-y-2 w-full">
      {value && (
        <div
          className="flex items-center justify-between border rounded px-3 py-2 text-xs bg-white cursor-pointer w-full"
          onClick={openFile}
          title={getFilename()}>
          <div className="flex items-center gap-2 overflow-hidden">
            {type === 'image' ? (
              <ImageIcon className="w-4 h-4 text-black" />
            ) : (
              <FileIcon className="w-4 h-4 text-black" />
            )}
            <span className="truncate max-w-[160px] font-medium text-black">
              {getTruncatedName(getFilename())}
            </span>
          </div>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onChange(null);
            }}
            className="text-muted-foreground hover:text-red-500 transition relative group">
            <X className="w-4 h-4" />
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] px-1 py-0.5 bg-black text-white rounded opacity-0 group-hover:opacity-100 transition">
              {tCommon('actions.del')}
            </span>
          </button>
        </div>
      )}

      {!value && (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 border border-dashed rounded text-xs text-primary hover:bg-muted w-full">
          {type === 'image' ? (
            <>
              <ImageIcon className="w-4 h-4" /> + {tUi('media.addImage')}
            </>
          ) : (
            <>
              <FileIcon className="w-4 h-4" /> + {tUi('media.addFile')}
            </>
          )}
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept={type === 'image' ? 'image/*' : undefined}
        className="hidden"
        onChange={handleFileChange}
      />

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogTitle></DialogTitle>
        <DialogContent className="max-w-[600px]">
          <DialogClose className="outline-none absolute right-2 top-2">
            <XIcon />
          </DialogClose>
          {value && type === 'image' && (
            <img
              src={
                value instanceof File
                  ? URL.createObjectURL(value)
                  : (value as string)
              }
              alt="Seçilen görsel"
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
