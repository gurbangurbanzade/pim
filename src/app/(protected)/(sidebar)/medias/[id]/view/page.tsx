import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { mediasApi, permissionsApi, rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/medias/view'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('medias');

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
  const media = await mediasApi.detail(id);

  return <ViewContainer media={media?.data?.role} />;
};

export default ViewPage;
