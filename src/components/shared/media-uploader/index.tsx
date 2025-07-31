'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { EyeIcon, TrashIcon, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import ImgIcon from '@/components/icons/image-icon';
import PlusIcon from '@/components/icons/plus-icon';
import WarningIcon from '@/components/icons/warning-icon';

type MediaFile = {
  id?: number;
  url: string;
  name?: string;
  position: number;
  file?: File;
};

type MediaUploaderProps = {
  mediaFiles: MediaFile[];
  onChange: (files: MediaFile[]) => void;
  maxFiles?: number;
  accept?: string;
  label?: string;
  className?: string;
};

const MediaUploader = ({
  className = '',
  mediaFiles = [],
  onChange,
  maxFiles = 10,
  accept = 'image/*',
  label
}: MediaUploaderProps) => {
  const t = useTranslations('ui.media');
  const tCommon = useTranslations('common');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteImageIndex, setDeleteImageIndex] = useState<number | null>(null);

  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    const newFiles: MediaFile[] = Array.from(e.target.files).map(
      (file, index) => ({
        url: URL.createObjectURL(file),
        name: file.name,
        position: mediaFiles.length + index,
        file
      })
    );

    const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxFiles);
    onChange(updatedFiles);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (!e.dataTransfer.files?.length) return;

    const newFiles: MediaFile[] = Array.from(e.dataTransfer.files).map(
      (file, index) => ({
        url: URL.createObjectURL(file),
        name: file.name,
        position: mediaFiles.length + index,
        file
      })
    );

    const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxFiles);
    onChange(updatedFiles);
  };

  const handleRemove = (index: number) => {
    const updatedFiles = [...mediaFiles];
    updatedFiles.splice(index, 1);
    onChange(updatedFiles.map((f, idx) => ({ ...f, position: idx })));
    setDeleteImageIndex(null);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handlePreview = (imageUrl: string) => {
    setPreviewImage(imageUrl);
  };

  const handleDragStart = (index: number) => {
    setDragStartIndex(index);
  };

  const handleDragEnter = (index: number) => {
    setDragOverIndex(index);
  };

  const handleDropItem = (dropIndex: number) => {
    if (dragStartIndex === null || dragStartIndex === dropIndex) return;

    const updatedFiles = [...mediaFiles];
    const draggedItem = updatedFiles[dragStartIndex];
    updatedFiles.splice(dragStartIndex, 1);
    updatedFiles.splice(dropIndex, 0, draggedItem);

    const reOrdered = updatedFiles.map((file, idx) => ({
      ...file,
      position: idx
    }));

    onChange(reOrdered);
    setDragStartIndex(null);
    setDragOverIndex(null);
  };

  const sortedFiles = [...mediaFiles].sort((a, b) => a.position - b.position);

  return (
    <div className={`w-full ${className}`}>
      {label && <div className="text-[12px] font-[700] mb-[6px]">{label}</div>}
      <div className="border-1 border rounded-[3px] p-[19px]">
        {sortedFiles.length > 0 ? (
          <div className="flex flex-wrap items-start justify-start gap-4">
            {sortedFiles.map((file, index) => (
              <Card
                key={file.url}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragEnter={() => handleDragEnter(index)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDropItem(index)}
                className={cn(
                  'overflow-hidden relative group cursor-pointer w-[130px] h-[130px] border-[#6F42C1]',
                  dragOverIndex === index ? 'ring-2 ring-[#6F42C1]' : ''
                )}>
                <div
                  className="aspect-square relative"
                  onClick={() => handlePreview(file.url)}>
                  <Image
                    src={file.url}
                    alt={file.name || `Image ${index}`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-[#000000B2] transition-all duration-200 flex items-center justify-center">
                    <EyeIcon className="text-white h-4 w-4 opacity-100" />
                  </div>
                </div>
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-opacity-50 rounded-full p-1 hover:bg-[#6F42C1]"
                  onClick={e => {
                    e.stopPropagation();
                    setDeleteImageIndex(index);
                  }}>
                  <TrashIcon size={16} className="h-4 w-4 text-white" />
                </button>
              </Card>
            ))}

            {sortedFiles.length < maxFiles && (
              <Card
                className="w-[130px] h-[130px] border-[1px] border-[#6F42C1] rounded-[3px] aspect-square flex flex-col gap-[13px] items-center pt-10 cursor-pointer bg-[#FBFBFB]"
                onClick={handleBrowseClick}>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept={accept}
                  className="hidden"
                />
                <div className="w-6 h-6 flex items-center justify-center border-[1px] border-[#8799ad] rounded-[50%]">
                  <PlusIcon />
                </div>
                <p className="font-[500] text-[12px]">{t('add')}</p>
              </Card>
            )}
          </div>
        ) : (
          <div
            className={`flex flex-col items-center gap-[20px] transition-colors ${
              isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept={accept}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleBrowseClick}
              className="text-[12px] font-[700] text-[#6F42C1]">
              +{t('browseFiles')}
            </button>
            <ImgIcon />

            <p className="text-[12px] font-[700] text-steelMuted">
              {t('maxFilesAllowed')}
            </p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-[500px] rounded-[3px] h-[389px] flex flex-col gap-[0px] justify-start p-0 overflow-hidden">
          <DialogHeader className="relative space-y-0 p-5 h-auto pb-[10px] ">
            <DialogTitle></DialogTitle>
            <p className="font-[700] text-[12px]">{t('previewImage')}</p>
            <div className="absolute top-2 right-2 z-10">
              <button onClick={() => setPreviewImage(null)} className="p-2">
                <X className="h-4 w-4" />
              </button>
            </div>
          </DialogHeader>
          <div className="border-b-[1px] border-lightGray mx-5 mb-5"></div>
          {previewImage && (
            <div className="border-[1px] border-lightGray w-[230px] h-[230px] mx-auto relative">
              <Image
                src={previewImage}
                alt="Preview"
                fill
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog
        open={deleteImageIndex !== null}
        onOpenChange={open => !open && setDeleteImageIndex(null)}>
        <DialogHeader className="space-y-0 p-0 ">
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <DialogContent className="max-w-[270px] rounded-[3px] flex flex-col gap-[16px] justify-start p-0 overflow-hidden">
          <div className="p-5 flex flex-col gap-[16px]">
            <div className="font-[700] text-[12px] pb-[10px] border-b-[1px]  border-lightGray flex items-center gap-[7px] ">
              <WarningIcon />
              {t('areYouSure')}
            </div>
            <div className="flex justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteImageIndex(null)}
                className="min-w-[100px]">
                {tCommon('actions.cancel')}
              </Button>

              <Button
                type="button"
                variant="destructive"
                onClick={() =>
                  deleteImageIndex !== null && handleRemove(deleteImageIndex)
                }
                className="min-w-[100px]">
                {tCommon('actions.del')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MediaUploader;
