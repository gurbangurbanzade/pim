'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TBrand } from '@/types/brand.type';
import { brandsApi } from '@/services/api';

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

export async function productsExportAction() {
  try {
    const resp = await productsApi.custom.get(`/export`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}