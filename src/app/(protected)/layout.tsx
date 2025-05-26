import React, { PropsWithChildren } from 'react';
import { redirect } from 'next/navigation';

import { checkTokenApi } from '@/services/api';

const ProtectedLayout = async ({ children }: PropsWithChildren) => {
  try {
    await checkTokenApi.list();
    return <>{children}</>;
  } catch {
    redirect('/auth/login');
  }
};

export default ProtectedLayout;
