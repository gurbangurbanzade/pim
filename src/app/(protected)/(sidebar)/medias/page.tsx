import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { mediasApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(() => import('@/containers/medias/list'), {
  loading: () => <Spinner />
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('medias');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    name?: string;
    attributeType?: string;
    alias?: string;
    status?: string;
    attributeGroupId?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    name = '',
    attributeType = '',
    alias = '',
    status = '',
    attributeGroupId = ''
  } = await searchParams;

  const medias = await mediasApi.list({
    page,
    name,
    attributeType,
    alias,
    status,
    attributeGroupId
  });
  return <ListContainer data={medias.data} />;
};

export default ListPage;
