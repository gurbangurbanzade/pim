import dynamic from 'next/dynamic';

import Spinner from '@/components/customs/spinner';

const LoginContainer = dynamic(
  () => import('@/containers/auth/login-container'),
  {
    loading: () => <Spinner />
  }
);

const LoginPage = () => {
  return <LoginContainer />;
};

export default LoginPage;
