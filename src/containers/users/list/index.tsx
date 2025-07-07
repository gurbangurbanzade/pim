'use client';

import { startTransition, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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

import { TFilter, TPagination } from '@/types/common.type';
import { TRole } from '@/types/role.type';
import { TUser } from '@/types/user.type';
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
import { userDeleteAction } from '@/app/(protected)/(sidebar)/users/actions';

import UsersFilter from '../filter';

type TProps = {
  users: {
    pagination: TPagination;
    filters: TFilter;
    items: TUser[];
  };
  roles: TRole[];
};

const ListContainer = ({ users, roles }: TProps) => {
  const tUi = useTranslations('ui');
  const t = useTranslations('users');
  const tMenu = useTranslations('menu');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const [selectedIdForDelete, setSelectedIdForDelete] = useState<number | null>(
    null
  );

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'username',
      header: t('username')
    },
    {
      accessorKey: 'nameSurname',
      header: t('nameSurname'),
      cell: ({ row }) => (
        <span>{row.original?.firstName + ' - ' + row.original?.lastName}</span>
      )
    },
    {
      accessorKey: 'email',
      header: t('email')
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
      accessorKey: 'role',
      header: t('role'),
      cell: ({ row }) => <span>{row.original?.role?.name || '-'}</span>
    },
    {
      accessorKey: '',
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/users/${row.original.id}/view`}
            onClick={e => {
              e.stopPropagation();
            }}>
            <Button variant="view" size="sm">
              <EyeIcon />
            </Button>
          </Link>
          <Link
            href={`/users/${row.original.id}/edit`}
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
    data: users?.items || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  const handlePageChange = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', (index + 1).toString());
    router.push(`/users?${params.toString()}`);
  };

  const renderPaginationButtons = () => {
    const totalPages = Math.ceil(
      users?.pagination.total / users?.pagination.limit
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
      const resultPromise = userDeleteAction(selectedIdForDelete);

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
        router.push(`/users`);
      }
      setSelectedIdForDelete(null);
    });
  }

  return (
    <>
      <div className="flex justify-between">
        <Breadcrumb
          title={t('list')}
          items={[
            { label: tMenu('userManagement'), href: '#' },
            { label: t('list'), href: '#' }
          ]}
        />
        <Button
          variant="success"
          className="w-fit"
          onClick={() => router.push('/users/create')}>
          {tCommon('actions.create', {
            field: t('title')
          })}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <UsersFilter roles={roles} />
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
                        router.push(`/users/${row.original.id}/view`);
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
            <div className="text-xs font-medium text-[#8799AD]">
              {users?.pagination?.total > 0 ? (
                <>
                  {tUi('pagination.summary', {
                    start: (page - 1) * 10 + 1,
                    end: Math.min(page * 10, users?.pagination?.total),
                    total: users?.pagination?.total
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
