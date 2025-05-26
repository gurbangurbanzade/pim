import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/users/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('users');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const CreatePage = async () => {
  const roles = await rolesApi.list();

  return (
    <FormContainer roles={roles?.data?.items || []} type={FormType.CREATE} />
  );
};

export default CreatePage;
