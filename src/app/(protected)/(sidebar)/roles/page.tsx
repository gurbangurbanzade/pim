import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/roles/list'), {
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
    name?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const { page = 1, limit = 10, name = '' } = await searchParams;

  const roles = await rolesApi.list({
    page,
    limit,
    name
  });
  return <ListContainer roles={roles.data} />;
};

export default ListPage;
