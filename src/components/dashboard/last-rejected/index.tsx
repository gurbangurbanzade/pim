'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDate, formatDateWithTime } from '@/helper/date';
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState
} from '@tanstack/react-table';
import { ExternalLink } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

interface IProps {
  data: {
    id: number;
    orderId: number;
    locationId: number;
    shippingCode: string;
    trackingNumber: string;
    gross: string;
    total: string;
    subTotal: string;
    discount: string;
    currencyId: number;
    status: number;
    extraData: object;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    items: any[];
  }[];
}

const LastRejectedPackages = ({ data }: IProps) => {
  const router = useRouter();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: '',
      header: 'Sipariş No',
      cell: ({ row }) => <div>{row?.original?.order?.number || '-'}</div>
    },
    {
      accessorKey: 'number',
      header: 'Paket No'
    },
    {
      accessorKey: '',
      header: 'Lokasyon Adı',
      cell: ({ row }) => <div>{row?.original?.location?.name}</div>
    },
    {
      accessorKey: '',
      header: 'Ürün Adı',
      cell: ({ row }) => (
        <div>
          {row?.original?.rejects[0]?.product?.name.length > 20
            ? row?.original?.rejects[0]?.product?.name.slice(0, 20) + '...'
            : row?.original?.rejects[0]?.product?.name}
        </div>
      )
    },
    {
      accessorKey: '',
      header: 'Ret Sebebi',
      cell: ({ row }) => (
        <div>{row?.original?.rejects[0]?.description || '-'}</div>
      )
    },
    {
      accessorKey: 'createdAt',
      header: 'Sipariş Tarihi',
      cell: ({ row }) => (
        <div>{formatDateWithTime(row.getValue('createdAt'))}</div>
      )
    }
  ];

  const table = useReactTable<any>({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection
    }
  });

  return (
    <div className="rounded-lg border">
      <CardTitle className="ms-2 mt-3">
        Karşılanamayan Son 5 Paket
        <Link href={'/order-management/packages?status=REJECTED'}>
          <Button size={'sm'} className="ms-2">
            Tümü
            <ExternalLink />
          </Button>
        </Link>
      </CardTitle>
      <Table className="h-full r">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup, index) => (
            <TableRow key={index}>
              {headerGroup.headers.map(header => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table && table?.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <TableRow
                key={index}
                data-state={row.getIsSelected() && 'selected'}
                onClick={e => {
                  e.stopPropagation();
                  router.push(
                    `/order-management/orders/${row.original.orderId}`
                  );
                }}>
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell key={index}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                Sonuç bulunamadı.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default LastRejectedPackages;
