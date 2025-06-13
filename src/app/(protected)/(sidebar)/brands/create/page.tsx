import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

const BrandFormContainer = dynamic(
  () => import('@/containers/brands/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('brands');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const BrandCreatePage = async () => {
  return (
    <BrandFormContainer
      type={FormType.CREATE}
    />
  );
};

export default BrandCreatePage;
