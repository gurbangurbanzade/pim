import { TRole } from './role.type';

export type TUser = {
  authId?: string;
  createdAt?: string;
  email: string;
  first_name: string;
  id?: string;
  last_name: string;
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
