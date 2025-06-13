import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { brandsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/brands/view'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('brands');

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
  const brand = await brandsApi.detail(id);

  return <ViewContainer brand={brand.data} />;
};

export default ViewPage;
