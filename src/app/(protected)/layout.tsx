import React, { PropsWithChildren } from 'react';
import { redirect } from 'next/navigation';

import { checkTokenApi } from '@/services/api';
import UserHydrator from '@/components/shared/user-hydrator';

const ProtectedLayout = async ({ children }: PropsWithChildren) => {
  try {
    const response = await checkTokenApi.list();

    return (
      <>
        {children}
        <UserHydrator user={response.data?.user} />
      </>
    );
  } catch {
    redirect(
      process.env.NODE_ENV === 'development'
        ? '/auth/login'
        : 'https://login.machinarium.dev/logout'
    );
  }
};

export default ProtectedLayout;
