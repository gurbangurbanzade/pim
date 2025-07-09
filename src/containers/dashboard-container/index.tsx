'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { TProduct } from '@/types/product.type';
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
import SimpleTable, { TColumn } from '@/components/shared/simple-table';

type TProps = {
  dashboardData: {
    totalProductCount: number;
    lastSevenDaysProductCount: number;
    totalBrandCount: number;
    productsWithoutMediaCount: number;
    lastTenProducts: TProduct[];
  };
};
const DashboardContainer = ({ dashboardData }: TProps) => {
  console.log(dashboardData, 'dashboardData');
  const [dateFilter, setDateFilter] = useState<string>('last-month');
  const t = useTranslations('dashboard-page');

  const columns: TColumn[] = [
    { key: 'sku', header: t('sku') },
    { key: 'id', header: t('id') },
    { key: 'mainId', header: t('mainId') },
    { key: 'brandId', header: t('brandId') },
    { key: 'familyId', header: t('familyId') }
  ];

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
          <FirstCardLine
            dateFilter={dateFilter}
            totalProductCount={dashboardData?.totalProductCount || 0}
            lastSevenDaysProductCount={
              dashboardData?.lastSevenDaysProductCount || 0
            }
            totalBrandCount={dashboardData?.totalBrandCount || 0}
            productsWithoutMediaCount={
              dashboardData?.productsWithoutMediaCount || 0
            }
          />
        </CardHeader>
        <CardContent>
          <SimpleTable
            data={dashboardData?.lastTenProducts || []}
            columns={columns}
            // rowClickHandler={row => router.push(`/products/${row.id}/view`)}
            tableClassName="my-4"
            rowClassName={row =>
              row.status === 'inactive' ? 'opacity-60' : ''
            }
          />
        </CardContent>
      </Card>
    </>
  );
};

export default DashboardContainer;
