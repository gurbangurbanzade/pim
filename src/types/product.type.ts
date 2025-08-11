import { TAttribute, TAttributeType } from './attribute.type';
import { TMedia } from './media.type';
import { TMerchant } from './merchant.type';

export type TProduct = {
  id: number;
  name: {
    value: string;
    locale: string;
  }[];
  description: {
    value: string;
    locale: string;
  }[];
  sku: string;
  status: 'active' | 'draft' | 'archived';
  prices: TPrice[];
  brandId?: number;
  familyId?: number;
  brand?: TBrand;
  family?: TProductFamily;
  createdAt?: string;
  image?: {
    uri: {
      uri: string;
      locale: string;
    }[];
    createdAt: string;
    id: string;
  };
  barcode?: string;
  cargoDesi?: string;
  cargoHsCode?: string;
  tags: string[];
  merchants: TMerchant[];
};

export type TProductPayload = Omit<TProduct, 'id' | 'merchants'> & {
  merchants: number[];
};

export type TPrice = {
  currencyCode?: string;
  price: number;
  priceType: 'regular' | 'sale' | 'cost';
  taxRate: number;
  priceList?: TPriceList;
};

export type TBrand = {
  id: number;
  name: string;
  createdAt: string;
  status?: 'active' | 'draft' | 'archived' | null;
};
export type TPriceList = {
  id: number;
  name: string;
  createdAt: string;
  status: 'active' | 'draft' | 'archived';
};

export type TProductFamily = {
  id: number;
  alias?: string;
  status: 'active' | 'draft' | 'archived';
  createdAt?: string;
  name: {
    value: string;
    locale: string;
  }[];
  attributeGroups: {
    id: number;
    isAttributeRequired?: boolean;
    alias?: string;
    familyCount?: number;
  }[];

  // attributeGroupId?: number;
  // attributeGroup?: TAttributeGroup;
};

export type TProductAttributeGroup = {
  attributes: (TAttribute & {
    value: {
      value: string;
      locale: string;
    }[];
    type?: TAttributeType;
    options?: {
      value: { value: string; locale: string }[];
      id: number;
    }[];
    images?: TMedia[];
  })[];
  groupAlias: string;
  groupId: number;
  groupName: { value: string; locale: string }[];
};
