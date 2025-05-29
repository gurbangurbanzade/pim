import React, { PropsWithChildren } from 'react';
import { redirect } from 'next/navigation';

import { checkTokenApi } from '@/services/api';

const ProtectedLayout = async ({ children }: PropsWithChildren) => {
  try {
    await checkTokenApi.list();

    return <>{children}</>;
  } catch {
    redirect(
      process.env.NODE_ENV === 'development'
        ? '/auth/login'
        : 'https://login.machinarium.dev/logout'
    );
  }
};

export default ProtectedLayout;
