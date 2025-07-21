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

import { DEFAULT_LOCALE } from '@/constants';
import { TCurrency, TPagination } from '@/types/common.type';
import { PlaceType } from '@/types/enums/common';
import { TProduct, TProductFamily } from '@/types/product.type';
import { useLanguageSettings } from '@/hooks/use-language-settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import Breadcrumb from '@/components/shared/breadcrumb';
import StatusBadge from '@/components/shared/status-badge';
import { productDeleteAction } from '@/app/(protected)/(sidebar)/products/actions';

import FilterContainer from '../filter';
import ProductPreview from '../preview';

type Props = {
  data: {
    items: TProduct[];
    pagination: TPagination;
  };
  defaultCurrency: Omit<TCurrency, 'symbol'>;
  productFamilies: TProductFamily[];
};
const ListContainer = ({ data, productFamilies, defaultCurrency }: Props) => {
  const { settingsLocales } = useLanguageSettings(PlaceType.WEB);
  console.log(settingsLocales, 'settingsLocales');
  const [activeLocale, setActiveLocale] = useState<string | null>(
    settingsLocales?.find(l => l.isDefault)?.code || DEFAULT_LOCALE
  );

  const [selectedIdForDelete, setSelectedIdForDelete] = useState<number | null>(
    null
  );
  const [selectedProductIdForPreview, setSelectedProductIdForPreview] =
    useState<number>();
  const [isLoading, startTransition] = useTransition();
  const tUi = useTranslations('ui');
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const tMenu = useTranslations('menu');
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
      accessorKey: 'image',
      header: t('image'),
      cell: ({ row }) => {
        const imageUrl = row.original.image?.uri?.[0]?.uri;
        return (
          <div className="w-8 h-8 p-1 border border-lightGray flex items-center justify-center rounded-[3px]">
            <img
              src={imageUrl || '/images/icons/image-placeholder.svg'}
              alt={
                row.original.name?.find(l => l?.locale === activeLocale)
                  ?.value || ''
              }
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/icons/image-placeholder.svg';
              }}
              className="w-[18px] h-[18px] object-contain"
            />
          </div>
        );
      }
    },
    {
      accessorKey: 'sku',
      header: t('sku'),
      cell: ({ row }) => {
        const sku = row.original.sku;
        if (!sku) return '-';
        return (
          <div
            onClick={() =>
              setSelectedProductIdForPreview(Number(row.original.id))
            }
            className="text-xs text-[#1AA19C] cursor-pointer">
            {sku}
          </div>
        );
      }
    },
    {
      accessorKey: 'brand',
      header: t('brand'),
      cell: ({ row }) => {
        const brand = row.original.brand;
        if (!brand) return '-';

        return <div>{brand.name || '-'}</div>;
      }
    },
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => (
        <div>
          {truncateText(
            row?.original?.name?.find(l => l?.locale === activeLocale)?.value
          )}
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => {
        const status = row.original.status;
        if (!status) return '-';
        return (
          <StatusBadge status={status} label={t(`statusOptions.${status}`)} />
        );
      }
    },
    {
      accessorKey: 'createdAt',
      header: t('createdAt'),
      cell: ({ row }) => formatDateWithTime(row.original.createdAt || '-')
    },
    {
      accessorKey: '',
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            onClick={() =>
              setSelectedProductIdForPreview(Number(row.original.id))
            }
            variant="view"
            size="sm">
            <EyeIcon />
          </Button>

          <Link
            href={`/products/${row.original.id}/edit`}
            onClick={e => {
              e.stopPropagation();
            }}>
            <Button variant="warning" size="sm">
              <PencilIcon />
            </Button>
          </Link>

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
    data: data?.items || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  const handlePageChange = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', (index + 1).toString());
    router.push(`/products?${params.toString()}`);
  };

  const renderPaginationButtons = () => {
    const totalPages = Math.ceil(
      data?.pagination.total / data?.pagination.limit
    );
    const buttons: React.JSX.Element[] = [];
    const maxButtons = 5;

    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) {
        buttons.push(
          <Button
            key={i}
            variant={page === i ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => handlePageChange(i - 1)}>
            {i}
          </Button>
        );
      }
    } else {
      buttons.push(
        <Button
          key={1}
          variant={page === 1 ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => handlePageChange(0)}>
          1
        </Button>
      );

      if (page > 3) {
        buttons.push(<span key="start-ellipsis">...</span>);
      }

      const startPage = Math.max(2, page - 1);
      const endPage = Math.min(totalPages - 1, page + 1);

      for (let i = startPage; i <= endPage; i++) {
        buttons.push(
          <Button
            key={i}
            variant={page === i ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => handlePageChange(i - 1)}>
            {i}
          </Button>
        );
      }

      if (page < totalPages - 2) {
        buttons.push(<span key="end-ellipsis">...</span>);
      }

      buttons.push(
        <Button
          key={totalPages}
          variant={page === totalPages ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => handlePageChange(totalPages - 1)}>
          {totalPages}
        </Button>
      );
    }

    return buttons;
  };

  async function onDeleteConfirm() {
    startTransition(async () => {
      const resultPromise = productDeleteAction(selectedIdForDelete ?? 0);

      toast.promise(resultPromise, {
        pending: tCommon('messages.deleting', { field: t('title') })
      });
      const result = await resultPromise;

      if (!result?.success) {
        toast.error(
          result?.message ||
            tCommon('messages.deleteError', {
              field: t('title')
            })
        );
      } else {
        toast.success(tCommon('messages.deleteSuccess', { field: t('title') }));
        setSelectedIdForDelete(null);
      }
    });
  }

  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={t('list')}
          items={[
            { label: tMenu('productManagement'), href: '#' },
            { label: t('list'), href: '#' }
          ]}
        />
        <Button
          variant="success"
          className="w-fit"
          onClick={() => router.push('/products/create')}>
          {tCommon('actions.create', {
            field: t('title')
          })}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <FilterContainer productFamilies={productFamilies} />
        </CardHeader>
        <CardContent className="pb-[0px]">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      className="whitespace-nowrap last:text-center"
                      key={header.id}>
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
                    {tUi('pagination.noResults')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between space-x-2 py-5">
            <div className="text-xs font-medium text-coolSlate">
              {data?.pagination?.total > 0 ? (
                <>
                  {tUi('pagination.summary', {
                    start: (page - 1) * 10 + 1,
                    end: Math.min(page * 10, data?.pagination?.total),
                    total: data?.pagination?.total
                  })}
                </>
              ) : (
                <>{tUi('pagination.noResults')}</>
              )}
            </div>
            <div className="space-x-2">{renderPaginationButtons()}</div>
          </div>
        </CardContent>
      </Card>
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
      <ProductPreview
        productId={selectedProductIdForPreview}
        defaultCurrencyCode={defaultCurrency.code}
        onClose={() => setSelectedProductIdForPreview(undefined)}
      />
    </>
  );
};

export default ListContainer;
