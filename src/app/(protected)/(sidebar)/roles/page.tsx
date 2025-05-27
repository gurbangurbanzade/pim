import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const RolesContainer = dynamic(() => import('@/containers/permissions/list'), {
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
  }>;
};
const RolesListPage = async ({ searchParams }: Props) => {
  const { page = 1, limit = 10 } = await searchParams;

  const roles = await rolesApi.list({
    page,
    limit
  });


  return <RolesContainer roles={roles.data} />;
};

export default RolesListPage;
