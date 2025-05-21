export type TAttribute = {
  id?: number;
  alias: string;
  status: 'active' | 'draft' | 'archived';
  name: {
    value: string;
    locale: string;
  }[];
  attributeType?:
    | 'text'
    | 'number'
    | 'boolean'
    | 'image'
    | 'file'
    | 'date'
    | 'select';
  attributeGroupId?: number;
  attributeGroup?: TAttributeGroup;
  priceListId?: number;
};

export type TAttributeGroup = {
  id?: number;
  name: {
    value: string;
    locale: string;
  }[];
  alias: string;
  status?: 'active' | 'draft' | 'archived';
};
