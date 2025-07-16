import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { priceListsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const PriceListsContainer = dynamic(
  () => import('@/containers/price-lists/list'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const t = await getTranslations('priceLists');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    id?: string;
    ids?: string;
    status?: string;
    name?: string;
  }>;
};
const PriceListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    limit = 10,
    name = '',
    status = '',
    id = '',
    ids = ''
  } = await searchParams;

  const priceLists = await priceListsApi.list({
    page,
    name,
    status,
    id,
    ids,
    limit
  });

  console.log(priceLists, 'priceLists in price list page');

  return <PriceListsContainer priceLists={priceLists.data} />;
};

export default PriceListPage;
