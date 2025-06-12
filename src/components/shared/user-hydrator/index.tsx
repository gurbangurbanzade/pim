'use client';

import { useEffect } from 'react';

import { TUser } from '@/types/user.type';
import { useUser } from '@/hooks/use-user';

type Props = {
  user?: TUser;
};

const UserHydrator = ({ user }: Props) => {
  const setUser = useUser(state => state.setUser);

  useEffect(() => {
    if (user) {
      setUser(user);
    }
  }, [user, setUser]);

  return null;
};

export default UserHydrator;
