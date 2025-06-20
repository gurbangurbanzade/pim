'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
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
import { catalogUpdateAction } from '@/app/(protected)/(sidebar)/catalogs/actions';
import {
  getProductsWithNameAction,
  productUpdateAction
} from '@/app/(protected)/(sidebar)/products/actions';

import { MultiSelectSearch } from '../add-product';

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
  const [, startTransition] = useTransition();
  const tUi = useTranslations('ui');
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const [localSelected, setLocalSelected] = useState<number[]>([]);
  const page = parseInt('1', 10);

  useEffect(() => {
    if (open) {
      setLocalSelected(selectedProducts.map(p => p.id));
    }
  }, [open, selectedProducts]);

  const handleSave = async () => {
    startTransition(async () => {
      const payload = {
        ...catalog,
        products: [
          ...(catalog.products || []),
          ...selected.map(product => {
            return {
              id: product.id,
              sku: product.sku,
              status: product.status,
              createdAt: product.createdAt
            };
          })
        ]
      };
      console.log(payload, 'payload');
      if (selected.length > 0) {
        const result = await catalogUpdateAction(catalog.id || 0, payload);
        console.log(result, 'result promise');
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
        }
      } else {
        return;
      }
    });
  };
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fetchOptions = async (search: string) => {
    setIsLoading(true);
    const res = await getProductsWithNameAction(search); // öz endpoint-inə dəyiş
    console.log(res?.data?.items, 'fetch options');

    setOptions(res?.data?.items); // { label, value } array gözlənilir
    setIsLoading(false);
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length >= 3) {
        fetchOptions(query);
      } else {
        setOptions([]);
      }
    }, 400); // debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (option: Option) => {
    if (!selected.find(s => s.value === option.value)) {
      setSelected(prev => [...prev, option]);
    }
    setQuery('');
    setOptions([]);
  };

  const handleRemove = (value: string | number) => {
    setSelected(prev => prev.filter(item => item.value !== value));
  };
  const [selected, setSelected] = useState<any[]>([]);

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
            // Dilə uyğun label seçimi
            const label = item.name?.find(n => n.locale === 'tr');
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
