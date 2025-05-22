import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const RoleFormContainer = dynamic(() => import('@/containers/roles/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('roles');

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

const RoleUpdatePage = async ({ params }: Props) => {
  const { id } = await params;
  const role = await rolesApi.detail(id);

  return <RoleFormContainer type={FormType.UPDATE} role={role.data} />;
};

export default RoleUpdatePage;
