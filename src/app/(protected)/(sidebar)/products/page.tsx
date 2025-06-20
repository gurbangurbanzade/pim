import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import {
  defaultCurrencyApi,
  productFamiliesApi,
  productsApi
} from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/products/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('products');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    name?: string;
    sku?: string;
    status?: string;
    familyId?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    name = '',
    sku = '',
    status = '',
    familyId = ''
  } = await searchParams;

  const [products, productFamilies, defaultCurrency] = await Promise.all([
    productsApi.list({
      page,
      name,
      sku,
      status,
      familyId
    }),
    await productFamiliesApi.list({
      limit: 100
    }),
    await defaultCurrencyApi.list()
  ]);

  return (
    <ListContainer
      data={products.data}
      defaultCurrency={defaultCurrency.data}
      productFamilies={productFamilies.data.items}
    />
  );
};

export default ListPage;
