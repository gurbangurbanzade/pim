'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TBrand } from '@/types/brand.type';
import { TFilter } from '@/types/common.type';
import { brandsApi } from '@/services/api';

export async function brandCreateAction(data: any) {
  try {
    const resp = await brandsApi.custom.postForm('', data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function brandUpdateAction(id: number, data: any) {
  try {
    const resp = await brandsApi.custom.putForm(`${id}`, data);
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

export async function brandsExportAction(filter: TFilter) {
  try {
    const resp = await brandsApi.custom.get(`/export`, {
      ...filter
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
