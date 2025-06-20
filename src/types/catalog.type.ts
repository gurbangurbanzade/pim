import { TPrice } from './price.type';

export type TCatalogProduct = {
  sku: string;
  status: 'active' | 'inactive';
  id: number;
  createdAt: string;
};

export type TCatalog = {
  name: string;
  status?: 'active' | 'inactive';
  id?: number;
  createdAt?: string;
  priceListId?: number;
  priceList?: TPrice;
  products?: TCatalogProduct[];
};
