import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { productsApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(
  () => import('@/containers/products/attributes'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('products');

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
  const [product, attributeGroups] = await Promise.all([
    productsApi.detail(id),
    productsApi.custom.get(`/${id}/attributes`)
  ]);

  return (
    <FormContainer
      product={product.data}
      attributeGroups={attributeGroups.data.attributes}
    />
  );
};

export default UpdatePage;
