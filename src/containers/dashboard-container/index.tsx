'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { DEFAULT_LOCALE } from '@/constants';
import { TProduct } from '@/types/product.type';
import { useLanguage } from '@/hooks/use-language';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import ImgIcon from '@/components/icons/image-icon';
import FirstCardLine from '@/components/pages/dashboard/first-card-line';
import SimpleTable, { TColumn } from '@/components/shared/simple-table';
import StatusBadge from '@/components/shared/status-badge';
import { PlaceType } from '@/types/enums/common';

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
  const { locale } = useLanguage(PlaceType.WEB);
  const [dateFilter, setDateFilter] = useState<string>('last-month');
  const t = useTranslations('dashboard');

  const columns: TColumn[] = [
    {
      key: 'view',
      header: t('view'),
      render: row => {
        const imageUrl = row.image?.uri?.[0]?.uri;
        return (
          <div className="w-8 h-8 p-1 border border-lightGray flex items-center justify-center rounded-[3px]">
            <img
              src={imageUrl || '/images/icons/image-placeholder.svg'}
              alt={
                row.name?.find(l => l?.locale === DEFAULT_LOCALE)?.value || ''
              }
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/icons/image-placeholder.svg';
              }}
              className="w-[18px] h-[18px] object-contain"
            />
          </div>
        );
      }
    },
    { key: 'sku', header: t('sku') },
    {
      key: 'name',
      header: t('brand'),
      render: row => row?.brand?.name || '-'
    },
    {
      key: 'productName',
      header: t('productName'),
      render: row =>
        row?.name?.find(name => name.locale === locale)?.value || '-'
    },

    {
      key: 'status',
      header: t('status'),
      render: row => {
        const status = row?.status;
        return (
          <StatusBadge status={status} label={t(`statusOptions.${status}`)} />
        );
      }
    }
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
                  <SelectItem value="today">{t('today')}</SelectItem>
                  <SelectItem value="last-week">{t('last-7days')}</SelectItem>
                  <SelectItem value="last-month">{t('last-30days')}</SelectItem>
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
            title={t('lastTenProducts')}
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
