'use client';

import { useState } from 'react';
import { getDateRange } from '@/helper/date';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import FirstCardLine from '@/components/pages/dashboard/first-card-line';
import SecondCardLine from '@/components/pages/dashboard/second-card-line';

interface IProps {}
const DashboardContainer = ({}: IProps) => {
  const [dateFilter, setDateFilter] = useState<string>('last-month');

  return (
    <>
      <Card>
        <CardHeader className="pt-3">
          <div className="flex justify-end w-full mb-2">
            <Select
              value={dateFilter}
              onValueChange={value => setDateFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tarih" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="today">Bugün</SelectItem>
                  <SelectItem value="last-week">Son 7 Gün</SelectItem>
                  <SelectItem value="last-month">Son 30 Gün</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          {/* <FirstCardLine
            dateFilter={dateFilter}
            totalOrderCount={0}
            totalOrderAmount={0}
            totalOrdersShipped={0}
            totalProductsCount={0}
          />
          <SecondCardLine
            dateFilter={dateFilter}
            totalStockCount={0}
            totalLocationCount={0}
            totalChannelCount={0}
          /> */}
        </CardHeader>
      </Card>
    </>
  );
};

export default DashboardContainer;
