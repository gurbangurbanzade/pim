import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import {
  rolesApi,
  usersApi
} from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/users/form'), {
  loading: () => <Spinner />
});

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('users');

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

  const [user, roles] = await Promise.all([
    usersApi.detail(id),
    rolesApi.list()
  ]);

  return (
    <FormContainer
      roles={roles?.data?.items || []}
      type={FormType.UPDATE}
      user={user.data}
    />
  );
};

export default UpdatePage;
