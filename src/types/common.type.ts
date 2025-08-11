export type TPagination = {
  current: number;
  limit: number;
  total: number;
};
export type TFilter = {
  limit?: string;
  page?: string;
  sort?: string;
  order?: string;
  q?: string;
  status?: string;
  familyId?: string;
  id?: string;
  ids?: string;
  sku?: string;
  skus?: string;
  include?: string;
  name?: string;
  catalogId?: string;
  attribute?: string;
  attributeType?: string;
  priceListIds?: string;
};
export type TCurrency = {
  code: string;
  name: string;
  symbol: string;
};
