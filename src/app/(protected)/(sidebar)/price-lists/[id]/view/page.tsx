import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { priceListsApi, pricesApi, productsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

import { getPriceListProductAction } from '../../actions';

const ViewContainer = dynamic(() => import('@/containers/price-lists/view'), {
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

const ViewPage = async ({ params }: Props) => {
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

  // console.log(priceListProducts, 'priceListProducts.data.items');
  // return <div>salam</div>;
  return (
    <ViewContainer
      priceList={priceList.data}
      products={products.data}
      priceListProducts={priceListProducts?.data}
    />
  );
};

export default ViewPage;
