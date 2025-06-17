import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { productsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/products/view'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('products');

  return {
    title: tCommon('actions.viewField', {
      field: t('title')
    })
  };
}

type Props = {
  params: Promise<{
    id: string;
  }>;
};

const ViewPage = async ({ params }: Props) => {
  const { id } = await params;
  const product = await productsApi.detail(id);
  // const [currencies, brands, productFamilies, priceLists] = await Promise.all([
  // currenciesApi.list(),
  // getBrandsWithNameAction((product.data as TProduct).brand?.name || ''),
  // getProductFamiliesWithNameAction(
  //   (product.data as TProduct).family?.name?.[0]?.value || ''
  // ),
  // getPriceListsWithNameAction(
  //   (product.data as TProduct).prices?.[0]?.priceList?.name || ''
  // )
  // ]);

  return <ViewContainer product={product.data} />;
};

export default ViewPage;
