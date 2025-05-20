export type TAttribute = {
  id?: string;
  alias: string;
  status: 'active' | 'passive';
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
};

export type TAttributeGroup = {
  id?: number;
  name: {
    value: string;
    locale: string;
  }[];
  alias: string;
};
