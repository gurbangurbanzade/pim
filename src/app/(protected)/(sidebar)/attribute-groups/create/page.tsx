import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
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
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const CreatePage = async () => {
  return <FormContainer type={FormType.CREATE} />;
};

export default CreatePage;
