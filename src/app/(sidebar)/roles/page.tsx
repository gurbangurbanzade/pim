import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { priceListsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const RolesContainer = dynamic(() => import('@/containers/roles/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const t = await getTranslations('roles');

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
const RolesListPage = async ({ searchParams }: Props) => {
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

  return <RolesContainer priceLists={priceLists.data} />;
};

export default RolesListPage;
