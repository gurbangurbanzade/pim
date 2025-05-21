import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { attributesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const AttributesListContainer = dynamic(
  () => import('@/containers/attributes/list'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('attributes');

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
const AttributesPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    name = '',
    attributeType = '',
    alias = '',
    status = '',
    attributeGroupId = ''
  } = await searchParams;

  const attributes = await attributesApi.list({
    page,
    name,
    attributeType,
    alias,
    status,
    attributeGroupId
  });
  return <AttributesListContainer attributes={attributes.data} />;
};

export default AttributesPage;
