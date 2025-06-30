export type TPrice = {
  name: string;
  status: 'active' | 'inactive';
  id?: number;
  createdAt?: string;
  products?: any;
};
