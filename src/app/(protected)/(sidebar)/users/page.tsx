import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { rolesApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/users/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const t = await getTranslations('users');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    roleId?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    limit = 10,
    username = '',
    firstName = '',
    lastName = '',
    email = '',
    roleId = ''
  } = await searchParams;
  const filter = {
    page,
    limit,
    username,
    firstName,
    lastName,
    email,
    roleId
  };
  const [users, roles] = await Promise.all([
    usersApi.list(filter),
    rolesApi.list()
  ]);
  return <ListContainer roles={roles?.data?.items || []} users={users.data} />;
};

export default ListPage;
