'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Checkbox } from '@radix-ui/react-checkbox';
import { ColumnDef } from '@tanstack/react-table';
import { set } from 'date-fns';
import { Trash2Icon, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalog } from '@/types/catalog.type';
import { FormType } from '@/types/enums/common';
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

import AddPriceListForm from '../add-price-list-form';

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

const AddPriceListDialog: React.FC<ProductSelectDialogProps> = ({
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
          router.push(`/price-lists/${priceList?.id}/view`);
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
      <DialogContent className="max-w-[597px] rounded-[3px] h-[389px] flex flex-col gap-[0px] justify-start p-0 overflow-hidden">
        <DialogHeader className="relative space-y-0 p-5 h-auto pb-[10px] ">
          <DialogTitle></DialogTitle>
          <p className="font-[700] text-[12px] flex items-center justify-between">
            {t('addPriceListTitle')}
            <button onClick={() => onOpenChange} className="p-2">
              <X className="h-4 w-4" />
            </button>
          </p>
        </DialogHeader>
        <div className="border-b-[1px] border-[#E5E5E5] mx-5 mb-5"></div>
        <div className="p-5">
          <AddPriceListForm type={FormType.CREATE} />
        </div>
        {/* <DialogFooter>
          <Button onClick={handleSave}>{t('addProduct')}</Button>
        </DialogFooter> */}
      </DialogContent>
    </Dialog>
  );
};

export default AddPriceListDialog;
