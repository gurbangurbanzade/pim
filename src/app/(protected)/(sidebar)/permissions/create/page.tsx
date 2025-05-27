import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';
import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

const RoleFormContainer = dynamic(() => import('@/containers/roles/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('roles');

  return {
    title: tCommon('actions.create', {
      field: t('title')
    })
  };
}

const RoleCreatePage = async () => {
  return <RoleFormContainer type={FormType.CREATE} />;
};

export default RoleCreatePage;
