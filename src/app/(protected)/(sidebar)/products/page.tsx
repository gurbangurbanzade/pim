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
    q?: string;
    status?: string;
    familyId?: string;
    sort?: string;
    order?: 'ASC' | 'DESC';
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    q = '',
    status = '',
    familyId = '',
    sort,
    order
  } = await searchParams;

  const [products, productFamilies, defaultCurrency] = await Promise.all([
    productsApi.list({
      page,
      q,
      status,
      familyId,
      include: 'true',
      ...(sort && order ? { sort, order } : {})
    }),
    productFamiliesApi.list({
      limit: 100
    }),
    defaultCurrencyApi.list()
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
