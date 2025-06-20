import React from 'react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

import { FormType } from '@/types/enums/common';
import { languageSettingsApi, rolesApi, usersApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const FormContainer = dynamic(
  () => import('@/containers/language-settings/form'),
  {
    loading: () => <Spinner />
  }
);

export async function generateMetadata() {
  const tCommon = await getTranslations('common');
  const t = await getTranslations('language-settings');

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

  const languageSettings = await languageSettingsApi.detail(id);
  console.log(languageSettings, 'languageSettings');
  return (
    <FormContainer
      type={FormType.UPDATE}
      languageSettings={languageSettings.data}
    />
  );
};

export default UpdatePage;
