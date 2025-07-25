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
    q?: string;
    status?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const { page = 1, q = '', status = '' } = await searchParams;
  const filter = {
    page,
    q,
    status
  };
  const merchants = await merchantsApi.list(filter);
  return <ListContainer merchants={merchants?.data} />;
};

export default ListPage;
