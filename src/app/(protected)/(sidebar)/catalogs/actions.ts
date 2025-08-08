'use server';

import { revalidatePath } from 'next/cache';
import { wrapResponse } from '@/helper/api-helper';

import { TCatalog } from '@/types/catalog.type';
import { TFilter } from '@/types/common.type';
import { catalogsApi } from '@/services/api';

export async function catalogCreateAction(data: TCatalog) {
  try {
    const resp = await catalogsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function catalogBulkCreateAction(id: number, data: any) {
  try {
    const resp = await catalogsApi.custom.postForm(`import/${id}`, data);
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

export async function catalogUpdateAction(id: number, data: TCatalog) {
  try {
    const resp = await catalogsApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function catalogDeleteAction(id: number) {
  try {
    const resp = await catalogsApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function addProductToCatalogAction(
  id: number,
  data: { products: number[] }
) {
  try {
    const resp = await catalogsApi.custom.post(`${id}/product`, data);
    if (resp.code === 200) {
      revalidatePath(`/catalogs/${id}/edit`);
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function catalogsExportAction({ page, limit }: TFilter) {
  try {
    const resp = await catalogsApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
