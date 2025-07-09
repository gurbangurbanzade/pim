import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { merchantsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/merchants/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const t = await getTranslations('merchants');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    limit?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const { page = 1, limit = 10 } = await searchParams;
  const filter = {
    page,
    limit
  };
  const merchants = await merchantsApi.list(filter);
  console.log(merchants, 'merchants');
  return <ListContainer merchants={merchants?.data} />;
};

export default ListPage;
