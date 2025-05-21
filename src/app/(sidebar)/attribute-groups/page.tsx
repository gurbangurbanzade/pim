import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { attributeGroupsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(
  () => import('@/containers/attribute-groups/list'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('attributeGroups');

  return {
    title: t('list')
  };
}

type Props = {
  searchParams: Promise<{
    page?: string;
    name?: string;
    alias?: string;
    status?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const { page = 1, name = '', alias = '', status = '' } = await searchParams;

  const attributeGroups = await attributeGroupsApi.list({
    page,
    name,
    alias,
    status
  });
  return <ListContainer attributeGroups={attributeGroups.data} />;
};

export default ListPage;
