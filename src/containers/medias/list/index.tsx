'use client';

import Image from 'next/image';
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
import { useTranslations } from 'next-intl';

import { TPagination } from '@/types/common.type';
import { PlaceType } from '@/types/enums/common';
import { TMedia } from '@/types/media.type';
import { useLanguage } from '@/hooks/use-language';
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

type Props = {
  data: {
    items: TMedia[];
    pagination: TPagination;
  };
};
const ListContainer = ({ data }: Props) => {
  console.log(data, 'data');
  const { locale } = useLanguage(PlaceType.WEB);
  const tUi = useTranslations('ui');
  const t = useTranslations('medias');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'image',
      header: t('image'),
      cell: ({ row }) => (
        <div>
          <Image
            src={
              row?.original.mimeType?.includes('pdf')
                ? '/images/icons/pdf.png'
                : row?.original?.uri?.find(u => u?.locale === locale)?.uri
                  ? row?.original?.uri?.find(u => u?.locale === locale)?.uri
                  : '/images/icons/image-placeholder.svg'
            }
            alt={row.original.entityType}
            width={30}
            height={30}
          />
        </div>
      )
    },
    {
      accessorKey: 'entityType',
      header: t('fileName'),
      cell: ({ row }) => (
        <div>
          {truncateText(
            row?.original?.uri
              ?.find(u => u?.locale === locale)
              ?.uri?.split('/')
              .pop() || '-'
          )}
        </div>
      )
    },
    {
      accessorKey: 'mimeType',
      header: t('fileType')
    },
    {
      accessorKey: 'createdAt',
      header: tCommon('columns.createdAt'),
      cell: ({ row }) => formatDateWithTime(row.original.createdAt || '-')
    },
    {
      accessorKey: 'size',
      header: tCommon('columns.size'),
      cell: ({ row }) => (
        <div>
          {row?.original?.uri?.find(u => u?.locale === locale)?.size / 1024 > 0
            ? `${(row?.original?.uri?.find(u => u?.locale === locale)?.size / 1024).toFixed(2)} MB`
            : `${row?.original?.uri?.find(u => u?.locale === locale)?.size.toFixed(2)} KB`}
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
    router.push(`/medias?${params.toString()}`);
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

  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={t('list')}
          items={[{ label: t('list'), href: '#' }]}
        />
        {/* <Button
          variant="success"
          className="w-fit"
          onClick={() => router.push('/medias/create')}>
          {tCommon('actions.create', {
            field: t('title')
          })}
        </Button> */}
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
                        router.push(`/medias/${row.original.id}/view`);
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
    </>
  );
};

export default ListContainer;
