export interface IChannel {
  id: number;
  name: string;
  orderUpdateDate: string;
  stockUpdateDate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: boolean | null;
}
