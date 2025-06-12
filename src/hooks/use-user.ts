import { create } from 'zustand';

import { TUser } from '@/types/user.type';

type UserStore = {
  user: TUser | null;
  setUser: (user: TUser) => void;
  clearUser: () => void;
};

export const useUser = create<UserStore>(set => ({
  user: null,
  setUser: user => set({ user }),
  clearUser: () => set({ user: null })
}));
