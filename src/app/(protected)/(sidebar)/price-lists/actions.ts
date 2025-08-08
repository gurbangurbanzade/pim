'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TFilter } from '@/types/common.type';
import { TPrice, TProductPrice } from '@/types/price.type';
import { importsApi, priceListsApi, productsApi } from '@/services/api';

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

export async function priceListsExportAction({ page, limit }: TFilter) {
  try {
    const resp = await priceListsApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function priceListUploadAction(id: number, data: any) {
  try {
    const resp = await priceListsApi.custom.postForm(`import/${id}`, data);
    if (resp.code === 200) {
      return {
        status: resp.status,
        success: true,
        message: resp?.data?.message,
        data: resp?.data
      };
    }
  } catch (error: any) {
    return {
      status: error?.code || 500,
      success: false,
      message:
        error?.data?.message ||
        Object.values(error?.data ?? {})
          .flat()
          .join(' '),
      error: error
    };
  }
}

export async function priceListUploadBatchIdAction(id: string) {
  try {
    const resp = await importsApi.list({
      batchId: id
    });
    if (resp.code === 200) {
      return {
        status: resp.status,
        success: true,
        message: resp?.data?.message,
        data: resp?.data
      };
    }
  } catch (error: any) {
    return {
      status: error?.code || 500,
      success: false,
      message:
        error?.data?.message ||
        Object.values(error?.data ?? {})
          .flat()
          .join(' '),
      error: error
    };
  }
}
