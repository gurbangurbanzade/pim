import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import {
  brandsApi,
  currenciesApi,
  priceListsApi,
  productFamiliesApi
} from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/products/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('products');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const CreatePage = async () => {
  const [currencies, brands, productFamilies, priceLists] = await Promise.all([
    currenciesApi.list(),
    brandsApi.list(),
    productFamiliesApi.list(),
    priceListsApi.list()
  ]);
  // const attributeGroups = await getAttributeGroupsWithNameAction('');

  return (
    <FormContainer
      currencies={currencies.data}
      brands={brands.data.items}
      productFamilies={productFamilies.data.items}
      priceLists={priceLists.data.items}
      type={FormType.CREATE}
      // attributeGroups={attributeGroups?.data?.items}
    />
  );
};

export default CreatePage;
