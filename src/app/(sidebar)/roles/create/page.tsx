import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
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
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const PriceListCreatePage = async () => {
  return <PriceListFormContainer type={FormType.CREATE} />;
};

export default PriceListCreatePage;
