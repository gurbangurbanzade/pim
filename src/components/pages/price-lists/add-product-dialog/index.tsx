'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Checkbox } from '@radix-ui/react-checkbox';
import { ColumnDef } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalog } from '@/types/catalog.type';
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
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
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
  priceList: TPriceList;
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
  const tAttribute = useTranslations('attributes');
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState<any[]>([]);

  const handleSave = async () => {
    startTransition(async () => {
      const payload = {
        prices: [
          {
            price: 10,
            priceType: 'cost',
            taxRate: 0
          },
          {
            price: 20,
            priceType: 'regular',
            taxRate: 0
          }
        ]
      };
      console.log(selected, 'selected');
      console.log(payload, 'payload');
      if (selected.id) {
        const result = await addProductToPriceListAction(
          priceList.id || 0,
          selected.id,
          payload
        );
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
          onOpenChange(false);
          router.push(`/price-lists/${priceList?.id}/view`);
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
    console.log(res?.data?.items, 'fetch options');

    setOptions(res?.data?.items);
    setIsLoading(false);
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length >= 3) {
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
        <>
          <DialogHeader>
            <DialogTitle>{t('selectedProducts')}</DialogTitle>
          </DialogHeader>
          <SingleSelectSearch
            fetcher={fetchProducts}
            selected={selected}
            onChange={setSelected}
            valueKey="id"
            labelKey={item => {
              // Dilə uyğun label seçimi
              const label = item.name?.find(n => n?.locale === 'tr');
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
        </>
        <>
          <div className="rounded-md border mt-5">
            <Table>
              <TableCaption className="mb-2">{tAttribute('list')}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">{t('required')}</TableHead>
                  <TableHead>{tAttribute('name')}</TableHead>
                  <TableHead>{tAttribute('type')}</TableHead>
                  <TableHead>{tAttribute('status')}</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {form.watch('attributes')?.map((attrObj, index) => {
                  const matched = attributes?.find(a => a.id === attrObj.id);
                  const name =
                    matched?.name?.find(n => n.locale === activeLocale)
                      ?.value || '-';
                  const status = matched?.status;
                  const type = matched?.attributeType;

                  return (
                    <TableRow key={attrObj.id}>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={attrObj.required}
                          onCheckedChange={(checked: boolean) => {
                            const updated = [...form.watch('attributes')];
                            updated[index].required = checked;
                            form.setValue('attributes', updated);
                          }}
                        />
                      </TableCell>
                      <TableCell>{name}</TableCell>
                      <TableCell>{type || '-'}</TableCell>
                      <TableCell>
                        {status ? (
                          <StatusBadge
                            status={status}
                            label={t(`statusOptions.${status}`)}
                          />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="destructive"
                          size={'sm'}
                          className="w-7 h-7"
                          onClick={() => {
                            const updated = form
                              .watch('attributes')
                              .filter((_, i) => i !== index);
                            form.setValue('attributes', updated);
                          }}>
                          <TrashIcon className="w-4 h-4 text-white" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductDialog;
