import { create } from 'zustand';

type UserType = {
  id: number;
  name: string;
  email: string;
};

type UserStore = {
  user: UserType | null;
  setUser: (user: UserType) => void;
  clearUser: () => void;
};

export const useUser = create<UserStore>(set => ({
  user: null,
  setUser: user => set({ user }),
  clearUser: () => set({ user: null })
}));
