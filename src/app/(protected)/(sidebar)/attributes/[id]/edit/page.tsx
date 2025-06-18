import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { attributesApi, attributeValuesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

import { getAttributeGroupsWithNameAction } from '../../actions';

const FormContainer = dynamic(() => import('@/containers/attributes/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('attributes');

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
  const attribute = await attributesApi.detail(id);
  const [attributeGroups, attributeValues] = await Promise.all([
    getAttributeGroupsWithNameAction(
      attribute?.data?.attributeGroup?.name?.[0]?.value || ''
    ),
    attributeValuesApi.list({
      attributeId: id,
      limit: 100
    })
  ]);

  return (
    <FormContainer
      type={FormType.UPDATE}
      attribute={attribute.data}
      attributeValues={attributeValues?.data?.items}
      attributeGroups={attributeGroups?.data?.items}
    />
  );
};

export default UpdatePage;
