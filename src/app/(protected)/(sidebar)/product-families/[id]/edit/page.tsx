import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { productFamiliesApi, rolesApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

import { getAttributeGroupsWithNameAction } from '../../../attributes/actions';

const FormContainer = dynamic(
  () => import('@/containers/product-families/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('productFamilies');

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

  const [productFamily, attributeGroups] = await Promise.all([
    productFamiliesApi.detail(id),
    getAttributeGroupsWithNameAction('')
  ]);
  console.log('productFamily', productFamily?.data);
  return (
    <FormContainer
      attributeGroups={attributeGroups?.data?.items}
      productFamily={productFamily?.data}
      type={FormType.UPDATE}
    />
  );
};

export default UpdatePage;
