import dynamic from 'next/dynamic';

import Spinner from '@/components/shared/spinner';

const ForgotPasswordContainer = dynamic(
  () => import('@/containers/auth/forgot-password-container'),
  {
    loading: () => <Spinner />
  }
);

const ForgotPasswordPage = () => {
  return <ForgotPasswordContainer />;
};

export default ForgotPasswordPage;
