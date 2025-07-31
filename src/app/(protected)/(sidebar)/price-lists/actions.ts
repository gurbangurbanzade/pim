'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TPrice, TProductPrice } from '@/types/price.type';
import { priceListsApi } from '@/services/api';

export async function priceListCreateAction(data: TPrice) {
  try {
    const resp = await priceListsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function priceListUpdateAction(id: number, data: TPrice) {
  try {
    const resp = await priceListsApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function priceListDeleteAction(id: number) {
  try {
    const resp = await priceListsApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getPriceListProductAction(id: number) {
  try {
    const resp = await priceListsApi.custom.get(`/${id}/products`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function addProductToPriceListAction(
  priceListId: number,
  productId: number,
  data: { prices: TProductPrice[] }
) {
  try {
    const resp = await priceListsApi.custom.post(
      `${priceListId}/products/${productId}`,
      data
    );
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function deleteProductToPriceListAction(
  priceListId: number,
  productId: number
) {
  try {
    const resp = await priceListsApi.custom.delete(
      `${priceListId}/products/${productId}`
    );
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function priceListsExportAction() {
  try {
    const resp = await priceListsApi.custom.get(`/export`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
