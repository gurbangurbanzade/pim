'use client';

import { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

export type TColumn = {
  key: string;
  header: string | ReactNode;
  render?: (row: any) => ReactNode;
};

type TProps = {
  data: any[];
  columns: TColumn[];
  emptyMessage?: string;
  rowClickHandler?: (row: any) => void;
  tableClassName?: string;
  rowClassName?: (row: any) => string;
};

const SimpleTable = ({
  data = [],
  columns = [],
  emptyMessage,
  rowClickHandler,
  tableClassName = '',
  rowClassName = () => ''
}: TProps) => {
  const tUi = useTranslations('ui');
  const defaultEmptyMessage = tUi('pagination.noResults');

  return (
    <div className={`rounded-md border ${tableClassName}`}>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map(column => (
              <TableHead key={column.key} className="whitespace-nowrap">
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <TableRow
                key={rowIndex}
                className={`${rowClassName(row)} ${
                  rowClickHandler ? 'cursor-pointer' : ''
                }`}
                onClick={
                  rowClickHandler ? () => rowClickHandler(row) : undefined
                }>
                {columns.map(column => (
                  <TableCell key={`${rowIndex}-${column.key}`}>
                    {column.render
                      ? column.render(row)
                      : row[column.key] !== undefined
                        ? row[column.key]
                        : '-'}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                {emptyMessage || defaultEmptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default SimpleTable;
