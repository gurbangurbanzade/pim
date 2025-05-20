import { Metadata } from 'next';
import dynamic from 'next/dynamic';

import { attributesApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const AttributesListContainer = dynamic(
  () => import('@/containers/attributes/list'),
  {
    loading: () => <Spinner />
  }
);

export const metadata: Metadata = {
  title: 'Nitelikler'
};

const AttributesPage = async () => {
  const attributes = await attributesApi.list();
  return <AttributesListContainer attributes={attributes.data} />;
};

export default AttributesPage;
