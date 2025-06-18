export type TProductFamily = {
  id?: number;
  alias: string;
  status: 'active' | 'draft' | 'archived';
  createdAt?: string;
  name: {
    value: string;
    locale: string;
  }[];
  attributeGroups: {
    id: number;
    isAttributeRequired: boolean;
    alias?: string;
  }[];

  // attributeGroupId?: number;
  // attributeGroup?: TAttributeGroup;
};
