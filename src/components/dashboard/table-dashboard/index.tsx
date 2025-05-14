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
export const renderOrderStatus = (status: number) => {
  let statusText = '';
  let statusColor = '';
  let bgColor = '';

  switch (status) {
    case 100: // CREATED
      statusText = 'Oluşturuldu';
      statusColor = 'text-blue-700';
      bgColor = 'bg-blue-500';
      break;
    case 150: // CANCELED
      statusText = 'İptal edildi';
      statusColor = 'text-red-700';
      bgColor = 'bg-red-500';
      break;
    case 200: // PREPARING
      statusText = 'Hazırlanıyor';
      statusColor = 'text-orange-700';
      bgColor = 'bg-orange-500';
      break;
    case 300: // SHIPPED
      statusText = 'Kargoya verildi';
      statusColor = 'text-purple-700';
      bgColor = 'bg-purple-500';
      break;
    case 400: // DELIVERED
      statusText = 'Teslim edildi';
      statusColor = 'text-green-700';
      bgColor = 'bg-green-500';
      break;
    case 500: // RETURNED
      statusText = 'İade edildi';
      statusColor = 'text-yellow-700';
      bgColor = 'bg-yellow-500';
      break;
    case 600: // RETURN_CANCELED
      statusText = 'İade iptal edildi';
      statusColor = 'text-gray-700';
      bgColor = 'bg-gray-500';
      break;
    case 1000: // REJECTED
      statusText = 'Reddedildi';
      statusColor = 'text-red-700';
      bgColor = 'bg-red-500';
      break;
    default:
      statusText = 'Bilinmeyen durum';
      statusColor = 'text-gray-700';
      bgColor = 'bg-gray-400';
  }

  return (
    <div className="flex items-center gap-2">
      <div className={`w-3 h-3 rounded-full ${bgColor}`}></div>
      <span className={`font-medium ${statusColor}`}>{statusText}</span>
    </div>
  );
};

const TableDashboard = ({ data }: IProps) => {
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
      cell: ({ row }) => <div>{row?.original?.order?.number}</div>
    },
    {
      accessorKey: 'number',
      header: 'Paket No'
    },
    {
      accessorKey: '',
      header: 'Depo',
      cell: ({ row }) => <div>{row?.original?.location?.name}</div>
    },
    {
      accessorKey: 'statusText',
      header: 'Statü',
      cell: ({ row }) => <div>{renderOrderStatus(row?.original?.status)}</div>
    },
    {
      accessorKey: '',
      header: 'Sipariş İl',
      cell: ({ row }) => <div>{row?.original?.order?.addresses[0]?.city}</div>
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
        Son 5 Paket
        <Link href={'/order-management/packages'}>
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
                  router.push(`/order-management/orders/${row.original.id}`);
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

export default TableDashboard;
