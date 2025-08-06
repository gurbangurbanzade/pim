'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Dropzone from "@/components/customs/dropzone";
import { X, ArrowDownToLine } from "lucide-react";
import { Button } from '@/components/ui/button';
import { useTranslations } from "next-intl";
import { useState } from "react";

interface IExcelUploadDialogProps {
  open: boolean;
  handleClose: () => void;
  onSampleDownload: () => void;
  onUpload: (file: File) => void | Promise<void>;
  subtitle: string;
}

export default function Index({open, handleClose, subtitle, onSampleDownload, onUpload}: IExcelUploadDialogProps) {

  const t = useTranslations('excelUploadDialog');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{t('title')}</span>
            <X color="#6b6b6b" onClick={handleClose} className="cursor-pointer" />
          </DialogTitle>
          <span className="mb-4">{subtitle}</span>
          <div className="mb-4">
            <Dropzone
              onChange={(acceptedFiles) => {
                setSelectedFile(acceptedFiles);
              }}
              title={t('dropzoneTitle')}
            />
          </div>
          <button className="flex items-center mt-[10px!important]" onClick={onSampleDownload}>
            <ArrowDownToLine className="mr-1" />
            {t('downloadSample')}
          </button>
          <div className="flex items-center justify-end mt-[30px!important]">
            <Button
              variant={"outline"}
              className="mr-2 w-[70px]"
              onClick={handleClose}
            >
              {t('close')}
            </Button>
            <Button
              variant={"view"}
              className="w-[70px]"
              onClick={() => onUpload(selectedFile!)}
            >
              {t('upload')}
            </Button>
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
