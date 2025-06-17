import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { permissionsApi, rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/roles/form'), {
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

const UpdatePage = async ({ params }: Props) => {
  const { id } = await params;
  const [role, permissions] = await Promise.all([
    rolesApi.detail(id),
    permissionsApi.list()
  ]);

  return (
    <FormContainer
      type={FormType.UPDATE}
      role={role?.data?.role}
      permissions={permissions?.data?.items || []}
      rolePermissions={role?.data?.permissions || []}
    />
  );
};

export default UpdatePage;
