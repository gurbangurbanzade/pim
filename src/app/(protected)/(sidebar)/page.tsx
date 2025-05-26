import dynamic from 'next/dynamic';

import Spinner from '@/components/shared/spinner';

const DashboardContainer = dynamic(
  () => import('@/containers/dashboard-container'),
  {
    loading: () => <Spinner />
  }
);

const DashboardPage = async () => {
  return <DashboardContainer />;
};
export default DashboardPage;
