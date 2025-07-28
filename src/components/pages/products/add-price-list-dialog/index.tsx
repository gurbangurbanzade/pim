'use client';

import { useTranslations } from 'next-intl';

import { FormType } from '@/types/enums/common';
import { TPrice } from '@/types/price.type';
import { TPriceList } from '@/types/product.type';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import XIcon from '@/components/icons/x-icon';

import AddPriceListForm from '../add-price-list-form';

type ProductSelectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: FormType;
  priceList: TPriceList[];
  productId: number;
  selectedPriceList?: TPrice | null;
};

const AddPriceListDialog: React.FC<ProductSelectDialogProps> = ({
  open,
  onOpenChange,
  priceList,
  productId,
  selectedPriceList,
  type
}) => {
  const t = useTranslations('products');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[597px] rounded-[3px]  flex flex-col gap-[0px] justify-start p-0 overflow-hidden">
        <DialogHeader className="relative space-y-0 p-5 h-auto pb-[10px] ">
          <DialogTitle></DialogTitle>
          <p className="font-[700] text-[12px] flex items-center justify-between">
            {t('addPriceListTitle')}
            <button onClick={() => onOpenChange(false)} className="">
              <XIcon />
            </button>
          </p>
        </DialogHeader>
        <div className="border-b-[1px] border-lightGray mx-5"></div>
        <div className="p-5">
          <AddPriceListForm
            productId={productId}
            type={type}
            priceList={priceList}
            selectedPriceList={selectedPriceList}
            onOpenChange={onOpenChange}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddPriceListDialog;
