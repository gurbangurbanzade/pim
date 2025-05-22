import { TPrice } from './price.type';

export type TCatalog = {
  name: string;
  status: 'active' | 'inactive';
  id?: number;
  createdAt?: string;
  priceListId?: number;
  priceList?: TPrice;
};
