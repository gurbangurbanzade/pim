import { TRole } from './role.type';

export type TUser = {
  authId?: string;
  createdAt?: string;
  email: string;
  firstName: string;
  id?: string;
  lastName: string;
  role?: TRole;
  roleId: number;
  status: 'active' | 'inactive';
  username: string;
  password?: string;
  projects?: {
    id: number;
    hasAccess: boolean;
    image: string;
    name: string;
    slug: string;
  }[];
};
