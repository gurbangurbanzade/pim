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
import { TPrice, TProductPrice } from '@/types/price.type';
import { TPriceList } from '@/types/product.type';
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
import XIcon from '@/components/icons/x-icon';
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
  type: FormType;
  extraColumns?: ColumnDef<any>[];
  priceList: TPriceList[];
  productId: number;
  selectedPriceList?: TPrice | null;
};

const AddPriceListDialog: React.FC<ProductSelectDialogProps> = ({
  open,
  onOpenChange,
  extraColumns = [],
  priceList,
  productId,
  selectedPriceList,
  type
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
