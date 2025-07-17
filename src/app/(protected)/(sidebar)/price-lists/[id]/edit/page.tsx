import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { priceListsApi, productsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

import { getPriceListProductAction } from '../../actions';

const FormContainer = dynamic(() => import('@/containers/price-lists/form'), {
  loading: () => <Spinner />
});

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
  const [priceList, products, priceListProducts] = await Promise.all([
    priceListsApi.detail(id),
    productsApi.list(),
    getPriceListProductAction(+id)
    // priceListsApi.list({
    //   priceListId: id
    //   // include: true
    // })
  ]);

  return (
    <FormContainer
      products={products.data}
      priceListProducts={priceListProducts?.data}
      type={FormType.UPDATE}
      priceList={priceList.data}
    />
  );
};

export default PriceListUpdatePage;
