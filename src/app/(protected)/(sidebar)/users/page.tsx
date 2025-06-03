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
const ListPage = async ({ searchParams }: Props) => {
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
  const [users, roles] = await Promise.all([
    usersApi.list(filter),
    rolesApi.list()
  ]);
  return <ListContainer roles={roles?.data?.items || []} users={users.data} />;
};

export default ListPage;
