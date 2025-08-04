export type TAttribute = {
  id?: number;
  alias?: string;
  status: 'active' | 'draft' | 'archived';
  name: {
    value: string;
    locale: string;
  }[];
  attributeType?: TAttributeType;
  familyCount?: number;
  attributeGroupId?: number;
  attributeGroup?: TAttributeGroup;
  attributeGroups?: TAttributeGroup[];
};

export type TAttributeType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'image'
  | 'file'
  | 'date'
  | 'select';

export type TAttributeValue = {
  id: number;
  value: {
    value: string;
    locale: string;
  }[];
  entityType: string;
  entityId: number;
};

export type TAttributeGroup = {
  id?: number;
  name: {
    value: string;
    locale: string;
  }[];
  alias?: string;
  status?: 'active' | 'draft' | 'archived';
  attributes: (TAttribute & { required: boolean })[];
};
