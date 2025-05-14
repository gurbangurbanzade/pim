import { useEffect, useState } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  SortingState,
  useReactTable
} from '@tanstack/react-table';

import { Pagination } from '@/types/domain/shared/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import Paginator from '@/components/table/paginator';

import { Input } from '../ui/input';
import { NoData } from '../ui/no-data';
import { TableError } from '../ui/table-error';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[] | null;
  loading: boolean;
  error?: string | null;
  skeletonRowLength?: number;
  onPaginationChange?: (pagination: PaginationState) => void;
  apiPagination?: Pagination;
  onCellUpdate?: (
    rowId: string,
    columnId: string,
    currentValue: string,
    dbId: string
  ) => Promise<void>;
  editableColumns?: string[];
}

export function DataTable<TData, TValue>({
  columns,
  data,
  loading,
  skeletonRowLength = 10,
  error,
  onPaginationChange,
  apiPagination,
  onCellUpdate,
  editableColumns = []
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 2
  });

  const [editingCell, setEditingCell] = useState<{
    rowId: string;
    columnId: string;
    currentValue: string;
    dbId: string;
  } | null>(null);

  const handleDoubleClick = (
    rowId: string,
    columnId: string,
    currentValue: string,
    dbId: string
  ) => {
    if (editableColumns.includes(columnId)) {
      setEditingCell({ rowId, columnId, currentValue, dbId });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingCell) {
      setEditingCell({
        ...editingCell,
        currentValue: e.target.value
      });
    }
  };

  const handleBlur = async () => {
    if (editingCell && onCellUpdate) {
      await onCellUpdate(
        editingCell.rowId,
        editingCell.columnId,
        editingCell.currentValue,
        editingCell.dbId.toString()
      );
      setEditingCell(null);
    }
  };

  const table = useReactTable({
    data: data ? data : [],
    columns,
    manualPagination: true,
    pageCount: apiPagination?.maxPage,
    rowCount: apiPagination?.totalRowCount,
    getSortedRowModel: getSortedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: updater => {
      const newPagination =
        typeof updater === 'function' ? updater(pagination) : updater;
      if (onPaginationChange) {
        onPaginationChange(newPagination);
      }
      return newPagination;
    },
    state: {
      sorting,
      pagination
    },
    onSortingChange: setSorting
  });

  useEffect(() => {
    if (apiPagination) {
      setPagination({
        pageIndex: apiPagination.currentPage - 1,
        pageSize: apiPagination.maxRowsPerPage
      });
    }
  }, [apiPagination]);

  const handlePageChange = (newPage: number) => {
    const page = newPage ? newPage - 1 : 0;
    table.setPageIndex(page);
  };

  if (loading) {
    return (
      <div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                    >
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
            {Array.from({ length: skeletonRowLength }, (_, i) => i + 1).map(
              idx => (
                <TableRow key={`row-${idx}`} id={idx.toString()}>
                  {columns.map((_, columnIdx) => (
                    <TableCell key={`cell-${idx}-${columnIdx}`}>
                      <div className="py-2">
                        <Skeleton className="h-5 w-3/4" />
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              )
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col items-center justify-end space-x-2 p-4 sm:flex-row">
          <div className="flex-1 text-sm text-muted-foreground">
            {'total:' +
              table.getRowCount() +
              'visible:' +
              table.getPaginationRowModel().rows.length}
          </div>
          <div className="space-x-2">
            {apiPagination && handlePageChange && (
              <Paginator
                pagination={apiPagination}
                handlePageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map(headerGroup => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map(header => {
                return (
                  <TableHead
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                  >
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
          {table.getRowModel().rows?.length > 0 ? (
            table.getRowModel().rows.map(row => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
              >
                {row.getVisibleCells().map(cell => {
                  const isEditing =
                    editingCell &&
                    editingCell.rowId === row.id &&
                    editingCell.columnId === cell.column.id;

                  return (
                    <TableCell
                      key={cell.id}
                      onDoubleClick={() =>
                        handleDoubleClick(
                          row.id,
                          cell.column.id,
                          cell.getValue() as string,
                          (row.original as { id: string }).id?.toString()
                        )
                      }
                    >
                      {isEditing ? (
                        <Input
                          value={editingCell.currentValue}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          autoFocus
                        />
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          ) : !!error ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-64 text-center">
                <TableError error={error} />
              </TableCell>
            </TableRow>
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-64 text-center">
                <NoData />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex flex-col items-center justify-end space-x-2 p-4 sm:flex-row">
        <div className="flex-1 text-sm text-muted-foreground">
          {'Total:' +
            table.getRowCount() +
            ' ' +
            'Now:' +
            table.getPaginationRowModel().rows.length}
        </div>
        <div className="space-x-2">
          {apiPagination && handlePageChange && (
            <Paginator
              pagination={apiPagination}
              handlePageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
