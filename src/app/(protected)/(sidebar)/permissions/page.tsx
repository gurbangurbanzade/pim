import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { permissionsApi, rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/permissions/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const t = await getTranslations('permissions');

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

  const permissions = await permissionsApi.list({
    page,
    limit
  });

  return <ListContainer permissions={permissions.data} />;
};

export default ListPage;
