'use server';

import { revalidatePath } from 'next/cache';
import { wrapResponse } from '@/helper/api-helper';

import { TFilter } from '@/types/common.type';
import { TProductPayload } from '@/types/product.type';
import {
  attributeGroupsApi,
  attributeValuesApi,
  brandsApi,
  mediasApi,
  merchantsApi,
  priceListsApi,
  productFamiliesApi,
  productsApi
} from '@/services/api';

export async function productCreateAction(data: TProductPayload) {
  try {
    const resp = await productsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productUpdateAction(id: number, data: TProductPayload) {
  try {
    const resp = await productsApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productImageCreateAction(id: number, data: FormData) {
  try {
    const resp = await productsApi.custom.putForm(`${id}/images`, data);

    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productDeleteAction(id: number) {
  try {
    const resp = await productsApi.remove(id);
    if (resp.code === 200) revalidatePath('/products');
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductDetailAction(id: number) {
  try {
    const resp = await productsApi.detail(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductAttributesAction(id: number) {
  try {
    const resp = await productsApi.custom.get(`/${id}/attributes`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductImagesAction(id: number) {
  try {
    const resp = await productsApi.custom.get(`/${id}/images`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getAttributeGroupsWithNameAction(name: string) {
  try {
    const resp = await attributeGroupsApi.list({ name, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getBrandsWithNameAction(name: string) {
  try {
    const resp = await brandsApi.list({ name, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getMerchantsWithNameAction(name: string) {
  try {
    const resp = await merchantsApi.list({ name, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductFamiliesWithNameAction(name: string) {
  try {
    const resp = await productFamiliesApi.list({ name, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getPriceListsWithNameAction(name: string) {
  try {
    const resp = await priceListsApi.list({ name, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductsWithNameAction(q: string) {
  try {
    const resp = await productsApi.list({ q, limit: 100 });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getProductPriceListAction(productId: string) {
  try {
    const resp = await productsApi.custom.get(`/${productId}/price-lists`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productPriceListCreateAction(
  productId: string | number,
  priceListId: string | number,
  data: any
) {
  try {
    const resp = await priceListsApi.custom.post(
      `/${priceListId}/products/${productId}`,
      data
    );
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productPriceListUpdateAction(
  productId: string | number,
  priceListId: string | number,
  data: any
) {
  try {
    const resp = await priceListsApi.custom.patch(
      `/${priceListId}/products/${productId}`,
      data
    );
    if (resp.code === 200) revalidatePath(`/products/${productId}/edit`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productPriceListDeleteAction(
  productId: string | number,
  priceListId: string | number
) {
  try {
    const resp = await priceListsApi.custom.delete(
      `/${priceListId}/products/${productId}`
    );
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeValueMediaCreateAction(data: FormData) {
  try {
    const resp = await mediasApi.custom.postForm('', data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productAttributeValueCreateAction(data: any) {
  try {
    const resp = await attributeValuesApi.custom.post('bulk', data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productsExportAction(filter: TFilter) {
  try {
    const resp = await productsApi.custom.get(`/export`, {
      ...filter
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
