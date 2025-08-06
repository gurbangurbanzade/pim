'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalog } from '@/types/catalog.type';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { addProductToCatalogAction } from '@/app/(protected)/(sidebar)/catalogs/actions';
import { getProductsWithNameAction } from '@/app/(protected)/(sidebar)/products/actions';

import { MultiSelectSearch } from '../../../shared/multi-select-seacrh';

type ProductSelectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: TCatalog;
};

const AddProductDialog: React.FC<ProductSelectDialogProps> = ({
  open,
  onOpenChange,
  catalog
}) => {
  const [, startTransition] = useTransition();
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const [selected, setSelected] = useState<any[]>([]);

  const handleSave = async () => {
    startTransition(async () => {
      const payload = {
        products: [
          ...(catalog?.products?.map(product => product.id) || []),
          ...selected.map(product => product.id)
        ]
      };
      if (selected.length > 0) {
        const result = await addProductToCatalogAction(
          catalog.id || 0,
          payload
        );
        if (!result?.success) {
          toast.error(
            result?.message ||
              tCommon('messages.updateError', { field: t('title') })
          );
          onOpenChange(false);
        } else {
          toast.success(
            tCommon('messages.updateSuccess', { field: t('title') })
          );
          onOpenChange(false);
          setSelected([]);
        }
      } else {
        return;
      }
    });
  };

  const fetchProducts = async (q: string) => {
    const res = await getProductsWithNameAction(q);
    const items =
      res?.data?.items?.filter(
        i =>
          catalog?.products?.findIndex(p => p.id === i.id) === -1 &&
          selected.findIndex(p => p.id === i.id) === -1
      ) || [];
    return items;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('selectedProducts')}</DialogTitle>
        </DialogHeader>
        <MultiSelectSearch
          fetcher={fetchProducts}
          selected={selected}
          onChange={setSelected}
          valueKey="id"
          labelKey={item => {
            const label = item.name[0];
            return label?.value || '---';
          }}
          placeholder={t('searchProducts')}
        />
        <DialogFooter>
          <Button
            onClick={() => {
              handleSave();
            }}>
            {t('add')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
