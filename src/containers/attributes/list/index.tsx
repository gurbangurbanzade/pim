'use client';

import * as React from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import defaultImage from '@/assets/images/static/default-img.png';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';

import { IRole } from '@/types/role.type';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import Breadcrumb from '@/components/customs/breadcrumb';
import Spinner from '@/components/customs/spinner';

const AttributesListContainer = ({ attributes }: any) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  console.log('attributes', attributes);

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'alias',
      header: 'Alias'
    },
    {
      accessorKey: 'name',
      header: 'Adı',
      cell: ({ row }) => (
        <div>{row?.original?.name?.[0]?.value?.slice(0, 30)}</div>
      )
    },

    {
      accessorKey: 'status',
      header: 'Status'
    },
    {
      accessorKey: 'attributeType',
      header: 'Nitelik Türü'
    }
  ];

  const table = useReactTable<any>({
    data: attributes?.items || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  const handlePageChange = (index: number) => {
    router.push(`/attributes?page=${index + 1}&limit=${limit}`);
  };

  const renderPaginationButtons = () => {
    const totalPages = Math.ceil(
      attributes?.pagination.total / attributes?.pagination.limit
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

  // if (isLoading) return <Spinner />;
  // if (error) return <p>Error loading products.</p>;

  return (
    <>
      <Breadcrumb
        title="Nitelikler"
        items={[{ label: 'Nitelikler', href: '#' }]}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between py-4 w-full">
            <Input
              placeholder="Arama..."
              value={(table.getState().globalFilter as string) ?? ''}
              onChange={event => table.setGlobalFilter(event.target.value)}
              className="max-w-sm"
            />
          </div>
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
                        router.push(`/product-management/${row.original.id}`);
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
                      Sonuç bulunamadı.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm font-medium text-gray-700 ">
              {attributes?.pagination?.total > 0 ? (
                <>
                  {(page - 1) * limit + 1} ile{' '}
                  {Math.min(page * limit, attributes?.pagination?.total)} arası
                  gösteriliyor (toplam {attributes?.pagination?.total} sonuç)
                </>
              ) : (
                <>Sonuç bulunamadı</>
              )}
            </div>
            <div className="space-x-2">{renderPaginationButtons()}</div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default AttributesListContainer;
