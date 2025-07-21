'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from '@/constants';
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

type Product = {
  id: number;
  name: string;
  price: number;
};
type Option = {
  label: string;
  value: string | number;
};

type ProductSelectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProducts: Product[];
  setSelectedProducts: (products: Product[]) => void;
  extraColumns?: ColumnDef<any>[];
  catalog: TCatalog;
};

const AddProductDialog: React.FC<ProductSelectDialogProps> = ({
  open,
  onOpenChange,
  selectedProducts,
  setSelectedProducts,
  extraColumns = [],
  catalog
}) => {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
          router.push(`/catalogs/${catalog?.id}/view`);
          setSelected([]);
        }
      } else {
        return;
      }
    });
  };

  const fetchOptions = async (search: string) => {
    setIsLoading(true);
    const res = await getProductsWithNameAction(search);

    setOptions(res?.data?.items);
    setIsLoading(false);
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length >= 2) {
        fetchOptions(query);
      } else {
        setOptions([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const fetchProducts = async (q: string) => {
    const res = await getProductsWithNameAction(q);
    return res?.data?.items || [];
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
            const label = item.name?.find(n => n?.locale === DEFAULT_LOCALE);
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
