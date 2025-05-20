import React from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';

import { FormType } from '@/types/enums/common';
import Spinner from '@/components/shared/spinner';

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
  return <AttributeFormContainer type={FormType.CREATE} />;
};

export default AttributeCreatePage;
