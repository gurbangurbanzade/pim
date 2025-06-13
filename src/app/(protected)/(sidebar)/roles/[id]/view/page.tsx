import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { permissionsApi, rolesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const ViewContainer = dynamic(() => import('@/containers/roles/view'), {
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

const ViewPage = async ({ params }: Props) => {
  const { id } = await params;
  const [role, permissions] = await Promise.all([
    rolesApi.detail(id),
    permissionsApi.list()
  ]);

  return (
    <ViewContainer
      permissions={permissions?.data?.items || []}
      rolePermissions={role?.data?.permissions || []}
      role={role?.data?.role}
    />
  );
};

export default ViewPage;
