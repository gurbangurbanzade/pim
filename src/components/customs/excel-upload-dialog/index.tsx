'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Dropzone from "@/components/customs/dropzone";
import { X } from "lucide-react";

interface IExcelUploadDialogProps {
  open: boolean;
  handleClose: () => void;
  subtitle: string;
}

export default function Index({open, handleClose, subtitle}: IExcelUploadDialogProps) {
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Toplu Ürün Ekle</span>
            <X color="#6b6b6b" onClick={handleClose} className="cursor-pointer" />
          </DialogTitle>
          <span className="mb-4">{subtitle}</span>
          <div>
            <Dropzone
              onChange={(acceptedFiles) => {
                console.log(acceptedFiles);
              }}
              title="Dosyası seçin ya da buraya sürükleyin"
            />
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
