'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import { truncateText } from '@/utils';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { EyeIcon, PencilIcon, TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCatalogProduct } from '@/types/catalog.type';
import { TPrice } from '@/types/price.type';
import { TPriceList, TProduct } from '@/types/product.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  addProductToPriceListAction,
  deleteProductToPriceListAction
} from '@/app/(protected)/(sidebar)/price-lists/actions';
import { productDeleteAction } from '@/app/(protected)/(sidebar)/products/actions';

import AddPriceListDialog from '../add-price-list-dialog';

type Props = {
  priceLists: TPriceList[];
  productId: number;
  priceList: TPriceList[];
};
const ProductPriceList = ({ priceLists, productId, priceList }: Props) => {
  const { settingsLocales } = useLanguageSettings();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string | null>(
    settingsLocales?.find(l => l.isDefault)?.code || 'tr'
  );
  const [selectedIdForDelete, setSelectedIdForDelete] = useState<number | null>(
    null
  );
  const [selectedPriceList, setSelectedPriceList] = useState<TPrice | null>(
    null
  );
  const [isLoading, startTransition] = useTransition();
  const tUi = useTranslations('ui');
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    if (!!settingsLocales?.length) {
      setActiveLocale(
        settingsLocales.find(l => l.isDefault)?.code || settingsLocales[0].code
      );
    }
  }, [settingsLocales]);

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'name',
      header: t('channel')
    },
    {
      accessorKey: 'salePrice',
      header: t('salePrice'),
      cell: ({ row }) =>
        row.original?.prices?.find(price => price?.priceType === 'regular')
          .price || '-'
    },
    {
      accessorKey: 'discountPrice',
      header: t('discountPrice'),
      cell: ({ row }) =>
        row.original?.prices?.find(price => price?.priceType === 'sale')
          ?.price || '-'
    },
    {
      accessorKey: 'buyingPrice',
      header: t('buyingPrice'),
      cell: ({ row }) =>
        // row.original?.prices?.find(price => price?.priceType === 'buy').price ||
        '-'
    },
    {
      accessorKey: 'currencyCode',
      header: t('currency')
    },

    {
      accessorKey: '',
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            onClick={e => {
              e.stopPropagation();
              setSelectedPriceList(row.original);
              setDialogOpen(true);
            }}
            variant="warning"
            size="sm">
            <PencilIcon />
          </Button>

          <Button
            variant="destructive"
            size="sm"
            disabled={isLoading}
            onClick={e => {
              e.stopPropagation();
              setSelectedIdForDelete(Number(row.original.id));
            }}>
            <TrashIcon />
          </Button>
        </div>
      )
    }
  ];

  const table = useReactTable<any>({
    data: priceLists || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  async function onDeleteConfirm() {
    // startTransition(async () => {
    //   const resultPromise = deleteProductToPriceListAction(
    //     priceList?.id || 0,
    //     selectedIdForDelete || 0
    //   );
    //   toast.promise(resultPromise, {
    //     pending: tCommon('messages.deleting', { field: t('title') })
    //   });
    //   const result = await resultPromise;
    //   if (!result?.success) {
    //     toast.error(
    //       result?.message ||
    //         tCommon('messages.deleteError', {
    //           field: t('title')
    //         })
    //     );
    //   } else {
    //     toast.success(tCommon('messages.deleteSuccess', { field: t('title') }));
    //     setSelectedIdForDelete(null);
    //     router.push(`/price-lists/${priceList?.id}/view`);
    //   }
    // });
  }

  return (
    <>
      <div className="rounded-md border mt-5">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHead className="whitespace-nowrap" key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table && table?.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      className="last:flex last:justify-end last:pr-5">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center">
                  {tUi('pagination.noResultsProductPriceList')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <AddPriceListDialog
        productId={productId || 0}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        priceList={priceList}
        extraColumns={columns}
        selectedPriceList={selectedPriceList}
      />

      <ConfirmDialog
        onConfirm={onDeleteConfirm}
        onOpenChange={() => setSelectedIdForDelete(null)}
        open={!!selectedIdForDelete}
        title={tCommon('messages.confirmDeleteTitle', {
          field: t('title')
        })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default ProductPriceList;
