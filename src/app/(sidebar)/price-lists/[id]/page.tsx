import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { attributesApi, priceListsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const PriceListFormContainer = dynamic(
  () => import('@/containers/price-lists/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('priceLists');

  return {
    title: tCommon('actions.update', {
      field: t('title')
    })
  };
}

type Props = {
  params: Promise<{
    id: string;
  }>;
};

const PriceListUpdatePage = async ({ params }: Props) => {
  const { id } = await params;
  const priceList = await priceListsApi.detail(id);

  return (
    <PriceListFormContainer type={FormType.UPDATE} priceList={priceList.data} />
  );
};

export default PriceListUpdatePage;
