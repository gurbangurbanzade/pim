'use client';

import { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import { CardTitle } from '@/components/ui/card';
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
  path?: string[];
};

type TProps = {
  title?: string;
  data: any[];
  columns: TColumn[];
  emptyMessage?: string;
  rowClickHandler?: (row: any) => void;
  tableClassName?: string;
  rowClassName?: (row: any) => string;
};

const getNestedValue = (
  obj: any,
  path: string[] | undefined,
  key: string
): any => {
  if (!path || path.length === 0) {
    return obj[key];
  }

  let current = obj;

  for (const part of path) {
    if (current && typeof current === 'object') {
      current = current[part];
    } else {
      return undefined;
    }
  }

  return current && typeof current === 'object' ? current[key] : undefined;
};

const SimpleTable = ({
  title = '',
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
    <div className={`${tableClassName}`}>
      <CardTitle className="text-[20px] font-bold mb-2">{title}</CardTitle>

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
                      : getNestedValue(row, column.path, column.key) !==
                          undefined
                        ? getNestedValue(row, column.path, column.key)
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
