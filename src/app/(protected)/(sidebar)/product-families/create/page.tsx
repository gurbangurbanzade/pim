import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

import { getAttributeGroupsWithNameAction } from '../../attributes/actions';

const FormContainer = dynamic(
  () => import('@/containers/product-families/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata(): Promise<Metadata> {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('productFamilies');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const CreatePage = async () => {
  const attributeGroups = await getAttributeGroupsWithNameAction('');

  return (
    <FormContainer
      type={FormType.CREATE}
      attributeGroups={attributeGroups?.data?.items}
    />
  );
};

export default CreatePage;
