import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';

import { FormType } from '@/types/enums/common';
import { attributeGroupsApi } from '@/services/api';
import Spinner from '@/components/customs/spinner';

const AttributeFormContainer = dynamic(
  () => import('@/containers/attributes/form'),
  {
    loading: () => <Spinner />
  }
);

export const metadata: Metadata = {
  title: 'Nitelik Oluştur'
};

const AttributeCreatePage = async () => {
  const attributeGroups = await attributeGroupsApi.list();
  return (
    <AttributeFormContainer
      type={FormType.CREATE}
      attributeGroups={attributeGroups.data}
    />
  );
};

export default AttributeCreatePage;
