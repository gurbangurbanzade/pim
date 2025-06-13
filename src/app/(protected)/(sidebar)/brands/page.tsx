import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { brandsApi, catalogsApi, priceListsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/brands/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const t = await getTranslations('brands');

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
    include?: string;
    priceListId?: string;
    externalChannelId?: string;
    alias?: string;
  }>;
};
const BrandsPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    limit = 10,
    name = '',
    alias = '',
    status = '',
    id = '',
    ids = '',
    include = '',
    priceListId = '',
    externalChannelId = ''
  } = await searchParams;
  const filter = {
    page,
    name,
    alias,
    status,
    id,
    ids,
    include,
    priceListId,
    externalChannelId,
    limit
  };
  const [brands] = await Promise.all([
    brandsApi.list(filter),
  ]);

  return (
    <ListContainer
      brands={brands.data}
    />
  );
};

export default BrandsPage;
