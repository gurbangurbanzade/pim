'use server';

import { TPrice, TProductPrice } from '@/types/price.type';
import { priceListsApi } from '@/services/api';

export async function priceListCreateAction(data: TPrice) {
  try {
    const resp = await priceListsApi.create(data);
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

export async function priceListUpdateAction(id: number, data: TPrice) {
  try {
    const resp = await priceListsApi.update(id, data);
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

export async function priceListDeleteAction(id: number) {
  try {
    const resp = await priceListsApi.remove(id);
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

export async function getPriceListProductAction(id: number) {
  try {
    const resp = await priceListsApi.custom.get(`/${id}/products`);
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

export async function addProductToPriceListAction(
  priceListId: number,
  productId: number,
  data: {
    prices: TProductPrice[];
  }
) {
  try {
    const resp = await priceListsApi.custom.post(
      `${priceListId}/products/${productId}`,
      data
    );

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
export async function deleteProductToPriceListAction(
  priceListId: number,
  productId: number
) {
  try {
    const resp = await priceListsApi.custom.delete(
      `${priceListId}/products/${productId}`
    );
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
