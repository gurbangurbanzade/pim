import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

const AttributeFormContainer = dynamic(
  () => import('@/containers/attributes/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('attributes');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const AttributeCreatePage = async () => {
  return <AttributeFormContainer type={FormType.CREATE} />;
};

export default AttributeCreatePage;
