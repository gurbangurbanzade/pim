import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { TProduct } from '@/types/product.type';
import { currenciesApi, productsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

import {
  getBrandsWithNameAction,
  getPriceListsWithNameAction,
  getProductFamiliesWithNameAction
} from '../../actions';

const FormContainer = dynamic(() => import('@/containers/products/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('products');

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
  const product = await productsApi.detail(id);
  const [currencies, brands, productFamilies, priceLists] = await Promise.all([
    currenciesApi.list(),
    getBrandsWithNameAction((product.data as TProduct).brand?.name || ''),
    getProductFamiliesWithNameAction(
      (product.data as TProduct).family?.name?.[0]?.value || ''
    ),
    getPriceListsWithNameAction(
      (product.data as TProduct).prices?.[0]?.priceList?.name || ''
    )
  ]);

  return (
    <FormContainer
      type={FormType.UPDATE}
      product={product.data}
      currencies={currencies.data}
      productFamilies={productFamilies?.data?.items || []}
      priceLists={priceLists?.data?.items || []}
      brands={brands?.data.items || []}
    />
  );
};

export default UpdatePage;
