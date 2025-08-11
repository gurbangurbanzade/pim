'use client';

import { useState, useTransition } from 'react';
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
import { EyeIcon, FolderDown, PencilIcon, TrashIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

import { TCurrency, TPagination } from '@/types/common.type';
import { TProduct, TProductFamily } from '@/types/product.type';
import { cn } from '@/lib/utils';
import { exportsApi } from '@/services/api';
import { useLocale } from '@/hooks/use-locale';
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
import SortIcon from '@/components/icons/sort-icon';
import Breadcrumb from '@/components/shared/breadcrumb';
import StatusBadge from '@/components/shared/status-badge';
import {
  productDeleteAction,
  productsExportAction
} from '@/app/(protected)/(sidebar)/products/actions';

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
  const { activeLocale } = useLocale();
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
  const sort = searchParams.get('sort') || '';
  const order = searchParams.get('order') || '';

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'image',
      header: t('image'),
      enableSorting: false,
      cell: ({ row }) => {
        const imageUrl = row.original.image?.uri?.[0]?.uri;
        return (
          <div className="w-12 h-12 border border-lightGray flex items-center justify-center rounded-[3px]">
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
              className="w-full h-full object-contain"
            />
          </div>
        );
      }
    },
    {
      accessorKey: 'sku',
      header: t('sku'),
      enableSorting: true,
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
      enableSorting: true,
      cell: ({ row }) => {
        const brand = row.original.brand;
        if (!brand) return '-';

        return <div>{brand.name || '-'}</div>;
      }
    },
    {
      accessorKey: 'name',
      header: t('name'),
      enableSorting: true,
      cell: ({ row }) => (
        <div>{truncateText(row?.original?.name?.[0]?.value)}</div>
      )
    },
    {
      accessorKey: 'status',
      header: t('status'),
      enableSorting: false,

      cell: ({ row }) => {
        const status = row.original.status;
        if (!status) return '-';
        return (
          <StatusBadge status={status} label={t(`statusOptions.${status}`)} />
        );
      }
    },
    {
      accessorKey: 'created_at',
      header: t('createdAt'),
      enableSorting: true,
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

  function handleSort(column: string) {
    const params = new URLSearchParams(searchParams.toString());
    const currentSort = params.get('sort');
    const currentOrder = params.get('order') || 'ASC';
    params.delete('page');

    if (currentSort === column) {
      params.set('order', currentOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      params.set('sort', column);
      params.set('order', 'ASC');
    }

    router.push(`/products?${params.toString()}`);
  }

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
  const exportList = () => {
    const params = new URLSearchParams(searchParams.toString());
    const page = params.get('page') || '1';
    const limit = params.get('limit') || '10';
    const sort = searchParams.get('sort') || '';
    const order = searchParams.get('order') || '';
    const q = searchParams.get('q') || '';
    const status = searchParams.get('status') || '';
    const familyId = searchParams.get('familyId') || '';


    startTransition(async () => {
      const resultPromise = productsExportAction({
        page,
        limit,
        sort,
        order,
        q,
        status,
        familyId
      });

      toast.promise(resultPromise, {
        pending: tCommon('messages.exporting', { field: t('title') })
      });

      const result = await resultPromise;

      if (!result?.success) {
        toast.error(
          result?.message ||
            tCommon('messages.exportError', {
              field: t('title')
            })
        );
      } else {
        toast.success(
          result?.message ||
            tCommon('messages.exportSuccess', { field: t('title') })
        );
      }
    });
  };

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
        <div className="flex  gap-2">
          <Button variant="outline" className="w-fit" onClick={exportList}>
            <FolderDown />
          </Button>
          <Button
            variant="success"
            className="w-fit"
            onClick={() => router.push('/products/create')}>
            {tCommon('actions.create', {
              field: t('title')
            })}
          </Button>
        </div>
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
                      className={cn(
                        'whitespace-nowrap last:text-center',
                        header.column.getCanSort() && 'cursor-pointer'
                      )}
                      key={header.id}
                      onClick={() => {
                        if (!header.column.getCanSort()) return;
                        const sortKey = header.column.id;
                        handleSort(sortKey);
                      }}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      {header.column.getCanSort() && (
                        <span className="text-[10px] ml-2 inline-block absolute">
                          <SortIcon
                            value={sort === header.column.id ? order : null}
                          />
                        </span>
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
