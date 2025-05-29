import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/permissions/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('permissions');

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
