import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { brandsApi } from '@/services/api';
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

const BrandUpdatePage = async ({ params }: Props) => {
  const { id } = await params;

  const brand = await brandsApi.detail(id);

  return (
    <BrandFormContainer
      type={FormType.UPDATE}
      brand={brand.data}
      logo={brand.data.images}
    />
  );
};

export default BrandUpdatePage;
