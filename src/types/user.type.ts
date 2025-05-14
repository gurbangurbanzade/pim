import { IRole } from './role.type';

export interface IUser {
  id: number;
  name: string;
  email: string;
  avatar: null;
  username: string;
  role: IRole;
  status: true;
  createdAt: string;
}
