import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { priceListsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const CatalogFormContainer = dynamic(
  () => import('@/containers/catalogs/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('catalogs');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const AttributeCreatePage = async () => {
  const priceLists = await priceListsApi.list();

  return (
    <CatalogFormContainer
      priceLists={priceLists?.data?.items || []}
      type={FormType.CREATE}
    />
  );
};

export default AttributeCreatePage;
