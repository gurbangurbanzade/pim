export type TPrice = {
  name: string;
  status: 'active' | 'draft' | 'archived';
  id?: number;
  createdAt?: string;
};
