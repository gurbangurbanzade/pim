'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TBrand } from '@/types/brand.type';
import { brandsApi } from '@/services/api';
import { TFilter } from '@/types/common.type';

export async function brandCreateAction(data: TBrand) {
  try {
    const resp = await brandsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function brandUpdateAction(id: number, data: TBrand) {
  try {
    const resp = await brandsApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function brandDeleteAction(id: number) {
  try {
    const resp = await brandsApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function brandsExportAction({
  page,
  limit
}: TFilter) {
  try {
    const resp = await brandsApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
