export type TPrice = {
  name: string;
  status: 'active' | 'inactive';
  id?: number;
  createdAt?: string;
  products?: any;
};

export type TProductPrice = {
  price: number;
  priceType: 'regular' | 'sale' | 'cost';
  taxRate?: number;
};
