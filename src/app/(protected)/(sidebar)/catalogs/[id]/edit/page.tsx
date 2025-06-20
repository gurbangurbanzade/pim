import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import {
  attributesApi,
  catalogsApi,
  priceListsApi,
  productsApi
} from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/catalogs/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('catalogs');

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

const UpdatePage = async ({ params }: Props) => {
  const { id } = await params;

  const [catalog, priceLists, products] = await Promise.all([
    catalogsApi.detail(id),
    priceListsApi.list(),
    productsApi.list()
  ]);
  return (
    <FormContainer
      priceLists={priceLists?.data?.items || []}
      type={FormType.UPDATE}
      catalog={catalog.data}
      products={products.data}
    />
  );
};

export default UpdatePage;
