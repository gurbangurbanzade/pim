import { IPermission } from './common.type';

export interface IRole {
  id: number;
  name: string;
  createdAt: string;
  permissions: IPermission[];
}
