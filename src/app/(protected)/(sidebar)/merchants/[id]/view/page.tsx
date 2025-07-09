import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { catalogsApi, rolesApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/users/view'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('users');

  return {
    title: tCommon('actions.update', {
      field: t('title')
    })
  };
}

type Props = {
  params: Promise<{
    id: string;
  }>;
};

const ViewPage = async ({ params }: Props) => {
  const { id } = await params;
  const user = await usersApi.detail(id);

  return <ViewContainer user={user.data} />;
};

export default ViewPage;
