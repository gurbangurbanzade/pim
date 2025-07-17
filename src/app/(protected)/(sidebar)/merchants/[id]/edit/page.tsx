import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { merchantsApi, rolesApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(() => import('@/containers/merchants/form'), {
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

  const merchant = await merchantsApi.detail(id);
  console.log('merchant.data', merchant.data);
  // return <div>edit</div>;
  return <FormContainer type={FormType.UPDATE} merchant={merchant.data} />;
};

export default UpdatePage;
