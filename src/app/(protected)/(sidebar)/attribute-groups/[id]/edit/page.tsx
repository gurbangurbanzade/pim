import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { attributeGroupsApi, attributesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(
  () => import('@/containers/attribute-groups/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('attributeGroups');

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

const UpdatePage = async ({ params }: Props) => {
  const { id } = await params;
  const [attributeGroup, attributes] = await Promise.all([
    attributeGroupsApi.detail(id),
    attributesApi.list({
      limit: 100
    })
  ]);

  return (
    <FormContainer
      type={FormType.UPDATE}
      attributes={attributes.data.items}
      attributeGroup={attributeGroup.data}
    />
  );
};

export default UpdatePage;
