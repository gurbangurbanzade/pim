'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatDateWithTime } from '@/helper/date';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { useTranslations } from 'next-intl';

import { TFilter, TPagination } from '@/types/common.type';
import { TPermission } from '@/types/permission.type';
import { TPrice } from '@/types/price.type';
import { TRole } from '@/types/role.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import Breadcrumb from '@/components/shared/breadcrumb';

type TProps = {
  permissions: {
    items: TPermission[];
    pagination: TPagination;
    filters: TFilter;
  };
};
const ListContainer = ({ permissions }: TProps) => {
  const tUi = useTranslations('ui');
  const t = useTranslations('permissions');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const columns: ColumnDef<TPermission>[] = [
    {
      accessorKey: 'name',
      header: t('name')
    },
    {
      accessorKey: 'description',
      header: t('description')
    }
  ];

  const table = useReactTable<any>({
    data: permissions?.items || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  const handlePageChange = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', (index + 1).toString());
    router.push(`/permissions?${params.toString()}`);
  };

  const renderPaginationButtons = () => {
    const totalPages = Math.ceil(
      permissions?.pagination.total / permissions?.pagination.limit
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

  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={t('list')}
          items={[
            { label: tMenu('tools'), href: '#' },
            { label: t('list'), href: '#' }
          ]}
        />
        <Button
          variant="success"
          className="w-fit"
          onClick={() => router.push('/permissions/create')}>
          {tCommon('actions.create', {
            field: t('title')
          })}
        </Button>
      </div>
      <Card>
        <CardHeader></CardHeader>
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
                        router.push(`/permissions`);
                      }}>
                      {row.getVisibleCells().map(cell => (
                        <TableCell key={cell.id}>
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
            <div className="text-xs font-medium text-[#8799AD]">
              {permissions?.pagination?.total > 0 ? (
                <>
                  {tUi('pagination.summary', {
                    start: (page - 1) * 10 + 1,
                    end: Math.min(page * 10, permissions?.pagination?.total),
                    total: permissions?.pagination?.total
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
    </>
  );
};

export default ListContainer;
