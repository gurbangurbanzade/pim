import dynamic from 'next/dynamic';

import { dashboardApi } from '@/services/api';
import Spinner from '@/components/shared/spinner';

const DashboardContainer = dynamic(
  () => import('@/containers/dashboard-container'),
  {
    loading: () => <Spinner />
  }
);

const DashboardPage = async () => {
  const dashboardData = await dashboardApi.list();

  return <DashboardContainer dashboardData={dashboardData?.data} />;
};
export default DashboardPage;
