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
  priceListIds?: number[];
  priceLists?: TPrice[];
  products?: TCatalogProduct[];
};
