import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { attributeGroupsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(
  () => import('@/containers/attribute-groups/view'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('attributeGroups');

  return {
    title: tCommon('actions.viewField', {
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
  const attributeGroup = await attributeGroupsApi.detail(id);

  return <ViewContainer attributeGroup={attributeGroup.data} />;
};

export default ViewPage;
