import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { attributesApi, catalogsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const CatalogsListContainer = dynamic(
  () => import('@/containers/catalogs/list'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const t = await getTranslations('catalogs');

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
const CatalogsPage = async ({ searchParams }: Props) => {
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

  const catalogs = await catalogsApi.list({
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
  });

  return <CatalogsListContainer catalogs={catalogs.data} />;
};

export default CatalogsPage;
