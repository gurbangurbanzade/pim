import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { attributesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/attributes/view'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('attributes');

  return {
    title: tCommon('actions.view', {
      title: `${t('title')} ${tCommon('actions.view')}`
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
  const attribute = await attributesApi.detail(id);

  return <ViewContainer attribute={attribute.data} />;
};

export default ViewPage;
