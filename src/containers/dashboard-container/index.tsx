'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { DEFAULT_LOCALE } from '@/constants';
import { PlaceType } from '@/types/enums/common';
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
import Breadcrumb from '@/components/shared/breadcrumb';
import SimpleTable, { TColumn } from '@/components/shared/simple-table';
import StatusBadge from '@/components/shared/status-badge';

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
  const t = useTranslations('dashboard');
  const tMenu = useTranslations('menu');
  const { locale } = useLanguage(PlaceType.WEB);
  const [dateFilter, setDateFilter] = useState<string>('last-month');

  const columns: TColumn[] = [
    {
      key: 'view',
      header: t('view'),
      render: row => {
        const imageUrl = row.image?.uri?.[0]?.uri;
        return (
          <div className="w-12 h-12 border border-lightGray flex items-center justify-center rounded-[3px]">
            <img
              src={imageUrl || '/images/icons/image-placeholder.svg'}
              alt={
                row.name?.find(l => l?.locale === DEFAULT_LOCALE)?.value || ''
              }
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/icons/image-placeholder.svg';
              }}
              className="w-full h-full object-contain"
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
      <div className="flex justify-between">
        <Breadcrumb
          title={t('title')}
          items={[{ label: t('title'), href: '#' }]}
        />
      </div>
      <Card className="border-none p-0 space-y-0">
        <CardHeader className="p-0  ">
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
        <CardContent className="px-0">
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
