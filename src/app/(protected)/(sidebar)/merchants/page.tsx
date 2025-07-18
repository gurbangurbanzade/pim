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
    id?: string;
    productId?: string;
    name?: string;
    merchantType?: string;
    taxNumber?: string;
    email?: string;
    phoneNumber?: string;
    include?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    limit = 10,
    id = '',
    productId = '',
    merchantType = '',
    taxNumber = '',
    email = '',
    phoneNumber = '',
    name = '',
    include = ''
  } = await searchParams;
  const filter = {
    page,
    limit,
    id,
    productId,
    merchantType,
    taxNumber,
    email,
    phoneNumber,
    name,
    include
  };
  const merchants = await merchantsApi.list(filter);
  return <ListContainer merchants={merchants?.data} />;
};

export default ListPage;
