'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Checkbox } from '@radix-ui/react-checkbox';
import { ColumnDef } from '@tanstack/react-table';
import { set } from 'date-fns';
import { Trash2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { DEFAULT_LOCALE } from '@/constants';
import { TCatalog } from '@/types/catalog.type';
import { TPrice } from '@/types/price.type';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import AutocompleteSelect from '@/components/customs/autocomplete-select';
import { MultiSelectSearch } from '@/components/shared/multi-select-seacrh';
import SingleSelectSearch from '@/components/shared/single-select-seacrh';
import StatusBadge from '@/components/shared/status-badge';
import {
  addProductToCatalogAction,
  catalogUpdateAction
} from '@/app/(protected)/(sidebar)/catalogs/actions';
import { addProductToPriceListAction } from '@/app/(protected)/(sidebar)/price-lists/actions';
import {
  getProductsWithNameAction,
  productUpdateAction
} from '@/app/(protected)/(sidebar)/products/actions';

const priceTypeOptions = [
  { label: 'Cost', value: 'cost' },
  { label: 'Regular', value: 'regular' },
  { label: 'Sale', value: 'sale' }
];

type Product = {
  id: number;
  name: string;
  price: number;
};
type Option = {
  label: string;
  value: string | number;
};

type PriceField = {
  price: number;
  priceType: 'cost' | 'regular' | 'sale';
};

type ProductSelectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProducts: Product[];
  setSelectedProducts: (products: Product[]) => void;
  extraColumns?: ColumnDef<any>[];
  priceList: TPrice;
};

const AddProductDialog: React.FC<ProductSelectDialogProps> = ({
  open,
  onOpenChange,
  selectedProducts,
  setSelectedProducts,
  extraColumns = [],
  priceList
}) => {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const tAGroup = useTranslations('attributeGroups');
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState<any>({});
  const [priceFields, setPriceFields] = useState<PriceField[]>([]);

  const handleSave = async () => {
    startTransition(async () => {
      const payload = {
        prices: priceFields.map(field => ({
          ...field,
          taxRate: 0
        }))
      };

      if (selected.id) {
        const result = await addProductToPriceListAction(
          priceList?.id || 0,
          selected.id,
          payload
        );

        if (!result?.success) {
          toast.error(
            result?.message ||
              tCommon('messages.updateError', { field: t('title') })
          );
          onOpenChange(false);
          setSelected({});
          setPriceFields([]);
        } else {
          toast.success(
            tCommon('messages.updateSuccess', { field: t('title') })
          );
          onOpenChange(false);
          router.push(`/price-lists/${priceList?.id}/edit`);
          setSelected([]);
          setPriceFields([]);
        }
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

  const handleAddField = () => {
    setPriceFields(prev => [...prev, { price: 0, priceType: 'cost' }]);
  };

  const handleFieldChange = (
    index: number,
    key: keyof PriceField,
    value: any
  ) => {
    setPriceFields(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      return updated;
    });
  };

  const handleRemoveField = (index: number) => {
    setPriceFields(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('selectedProducts')}</DialogTitle>
        </DialogHeader>

        <SingleSelectSearch
          fetcher={fetchProducts}
          selected={selected}
          onChange={setSelected}
          valueKey="id"
          labelKey={item => {
            const label = item.name?.find(n => n?.locale === DEFAULT_LOCALE);
            return label?.value || '';
          }}
          placeholder={t('searchProducts')}
        />
        {selected?.id && (
          <div className="mt-5 border rounded-md p-4 space-y-4">
            <h4 className="text-lg font-medium">{t('prices')}</h4>

            {priceFields.map((field, index) => (
              <div
                key={index}
                className="relative flex items-center gap-4 max-w-md">
                <select {...field} className="w-full border rounded px-3 py-2">
                  {priceTypeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <Input
                  type="number"
                  value={field.price || ''}
                  onChange={e =>
                    handleFieldChange(index, 'price', Number(e.target.value))
                  }
                  placeholder={t('enterPrice')}
                />

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => handleRemoveField(index)}
                  className="absolute  -right-12">
                  <Trash2Icon className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}

            <Button type="button" onClick={handleAddField}>
              + {tCommon('actions.add')}
            </Button>
          </div>
        )}

        <DialogFooter>
          <Button onClick={handleSave}>{t('addProduct')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
