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

import { TAttribute } from '@/types/attribute.type';
import { TPagination } from '@/types/common.type';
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
import Breadcrumb from '@/components/shared/breadcrumb';
import StatusBadge from '@/components/shared/status-badge';
import {
  productFamiliesExportAction,
  productFamilyDeleteAction
} from '@/app/(protected)/(sidebar)/product-families/actions';

import FilterContainer from '../filter';

type Props = {
  data: {
    items: TAttribute[];
    pagination: TPagination;
  };
};
const ListContainer = ({ data }: Props) => {
  const { activeLocale } = useLocale();
  const [selectedIdForDelete, setSelectedIdForDelete] = useState<number | null>(
    null
  );
  const [, startTransition] = useTransition();

  const tUi = useTranslations('ui');
  const t = useTranslations('productFamilies');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'id',
      header: 'ID'
    },
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => (
        <div>
          {truncateText(
            row?.original?.name?.find(l => l.locale === activeLocale)?.value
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
      header: tCommon('columns.createdAt'),
      cell: ({ row }) => formatDateWithTime(row.original.createdAt || '-')
    },
    {
      accessorKey: '',
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/product-families/${row.original.id}/view`}
            onClick={e => {
              e.stopPropagation();
            }}>
            <Button variant="view" size="sm">
              <EyeIcon />
            </Button>
          </Link>
          <Link
            href={`/product-families/${row.original.id}/edit`}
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
    router.push(`/product-families?${params.toString()}`);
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
    if (!selectedIdForDelete) return;
    startTransition(async () => {
      const resultPromise = productFamilyDeleteAction(selectedIdForDelete);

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
      }
      setSelectedIdForDelete(null);
    });
  }
  const exportList = () => {
    const params = new URLSearchParams(searchParams.toString());
    const page = params.get('page') || '1';
    const limit = params.get('limit') || '10';
    const name = params.get('name') || '';
    const status = params.get('status') || '';

    startTransition(async () => {
      const resultPromise = productFamiliesExportAction({
        page,
        limit,
        name,
        status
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
          <Button onClick={exportList} variant="outline" className="w-fit">
            <FolderDown />
          </Button>
          <Button
            variant="success"
            className="w-fit"
            onClick={() => router.push('/product-families/create')}>
            {tCommon('actions.create', {
              field: t('title')
            })}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <FilterContainer />
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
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
                      data-state={row.getIsSelected() && 'selected'}
                      onClick={e => {
                        e.stopPropagation();
                      }}>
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
          </div>

          <div className="flex items-center justify-between space-x-2 py-4">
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
        title={tCommon('messages.confirmDeleteTitle', { field: t('title') })}
        description={tCommon('messages.confirmDeleteDescription', {
          field: t('title')
        })}
      />
    </>
  );
};

export default ListContainer;
