'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  EyeIcon,
  PlusCircleIcon,
  TrashIcon,
  UploadIcon,
  X
} from 'lucide-react';
import { useTranslations } from 'next-intl';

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

type MediaUploaderProps = {
  mediaFiles: { id?: number; url: string; name?: string }[];
  onChange: (files: { id?: number; url: string; name?: string }[]) => void;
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
  const tMedia = useTranslations('medias');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteImageIndex, setDeleteImageIndex] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    const newFiles = Array.from(e.target.files).map(file => ({
      url: URL.createObjectURL(file),
      name: file.name
    }));

    const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxFiles);
    onChange(updatedFiles);
    e.target.value = ''; // Reset file input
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

    const newFiles = Array.from(e.dataTransfer.files).map(file => ({
      url: URL.createObjectURL(file),
      name: file.name
    }));

    const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxFiles);
    onChange(updatedFiles);
  };

  const handleRemove = (index: number) => {
    const updatedFiles = [...mediaFiles];
    updatedFiles.splice(index, 1);
    onChange(updatedFiles);
    setDeleteImageIndex(null); // Modal bağla
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handlePreview = (imageUrl: string) => {
    setPreviewImage(imageUrl);
  };

  return (
    <div className={`w-full ${className}`}>
      {label && <div className="text-[12px] font-[700] mb-[6px]">{label}</div>}
      <div className="border-1 border rounded-[3px] p-[19px]">
        {mediaFiles.length > 0 ? (
          <div className="">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {mediaFiles.map((file, index) => (
                <Card
                  key={index}
                  className="overflow-hidden relative group cursor-pointer"
                  onClick={() => handlePreview(file.url)}>
                  <div className="aspect-square relative">
                    <Image
                      src={file.url}
                      alt={file.name || `Image ${index}`}
                      fill
                      className="object-cover"
                    />
                    {/* Overlay əlavə edilir */}
                    <div className="absolute inset-0 bg-[#000000B2] transition-all duration-200 flex items-center justify-center">
                      {/* Göz iconu ortada göstərilir */}
                      <EyeIcon className="text-white h-8 w-8 opacity-100 transition-opacity duration-200" />
                    </div>
                  </div>
                  {/* Silmə iconu ağ rəngdə əlavə edilir */}
                  <button
                    type="button"
                    className="absolute top-2 right-2 bg-opacity-50 rounded-full p-1 opacity-100 transition-opacity duration-200 hover:opacity-100 hover:bg-[#6F42C1]"
                    onClick={e => {
                      e.stopPropagation();
                      setDeleteImageIndex(index);
                    }}>
                    <TrashIcon className="h-4 w-4 text-white" />
                  </button>
                </Card>
              ))}

              {mediaFiles.length < maxFiles && (
                <Card
                  className="border-[1px] border-[#6F42C1] raunded-[3px] aspect-square flex flex-col gap-[13px] items-center justify-center cursor-pointer bg-[#FBFBFB]"
                  onClick={handleBrowseClick}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept={accept}
                    className="hidden"
                  />
                  <div className="w-6 h-6 flex items-center justify-center border-[1px] rounded-[50%]">
                    <PlusIcon />
                  </div>
                  <p className="font-[500] text-[12px]">{t('add')}</p>
                </Card>
              )}
            </div>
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

      {/* Şəkil önizləmə modalı */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-[500px] rounded-[3px] h-[389px] flex flex-col gap-[20px] justify-start p-0 overflow-hidden">
          <DialogHeader className="relative space-y-0 p-5 h-auto pb-[10px] border-b-[1px] border-[#E5E5E5]">
            <DialogTitle></DialogTitle>
            <p className="font-[700] text-[12px]">{t('previewImage')}</p>
            <div className="absolute top-2 right-2 z-10">
              <button onClick={() => setPreviewImage(null)} className="p-2">
                <X className="h-4 w-4" />
              </button>
            </div>
          </DialogHeader>
          {previewImage && (
            <div className="border-[1px] border-[#E5E5E5] w-[230px] h-[230px] mx-auto relative">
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

      {/* Şəkil silmə təsdiqi modalı */}
      <Dialog
        open={deleteImageIndex !== null}
        onOpenChange={open => !open && setDeleteImageIndex(null)}>
        <DialogHeader className="space-y-0 p-0 ">
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <DialogContent className="max-w-[270px] rounded-[3px] flex flex-col gap-[16px] justify-start p-0 overflow-hidden">
          <div className="p-5 flex flex-col gap-[16px]">
            <p className="font-[700] text-[12px] pb-[10px] border-b-[1px] border-[#E5E5E5] flex items-center gap-[7px] ">
              <WarningIcon />
              {t('areYouSure')}
            </p>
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
