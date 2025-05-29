import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { languageSettingsApi, priceListsApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ListContainer = dynamic(
  () => import('@/containers/language-settings/list'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const t = await getTranslations('language-settings');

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
    code?: string;
    isDefault?: string;
  }>;
};
const ListPage = async ({ searchParams }: Props) => {
  const {
    page = 1,
    limit = 10,
    name = '',
    status = '',
    id = '',
    ids = '',
    isDefault = '',
    code = ''
  } = await searchParams;
  const filter = {
    page,
    name,
    status,
    id,
    ids,
    limit,
    isDefault,
    code
  };
  const [languageSettings] = await Promise.all([
    languageSettingsApi.list(filter)
  ]);
  return <ListContainer languageSettings={languageSettings?.data} />;
};

export default ListPage;
