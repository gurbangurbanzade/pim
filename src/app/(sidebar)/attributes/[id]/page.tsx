import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { attributesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const AttributeFormContainer = dynamic(
  () => import('@/containers/attributes/form'),
  {
    loading: () => <Spinner />
  }
);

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

const AttributeUpdatePage = async ({ params }: Props) => {
  const { id } = await params;
  const attribute = await attributesApi.detail(id);

  return (
    <AttributeFormContainer type={FormType.UPDATE} attribute={attribute.data} />
  );
};

export default AttributeUpdatePage;
