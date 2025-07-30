'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TMerchant } from '@/types/merchant.type';
import { merchantsApi } from '@/services/api';

export async function merchantCreateAction(data: TMerchant) {
  try {
    const resp = await merchantsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function merchantUpdateAction(id: number, data: TMerchant) {
  try {
    const resp = await merchantsApi.patch(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function merchantDeleteAction(id: number) {
  try {
    const resp = await merchantsApi.remove(id);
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