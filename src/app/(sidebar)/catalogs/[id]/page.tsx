import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { attributesApi, catalogsApi, priceListsApi } from '@/services/api';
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

const CatalogUpdatePage = async ({ params }: Props) => {
  const { id } = await params;

  const [catalog, priceLists] = await Promise.all([
    catalogsApi.detail(id),
    priceListsApi.list()
  ]);

  return (
    <CatalogFormContainer
      priceLists={priceLists?.data?.items || []}
      type={FormType.UPDATE}
      catalog={catalog.data}
    />
  );
};

export default CatalogUpdatePage;
