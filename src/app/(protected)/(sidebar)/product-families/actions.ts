'use server';

import { revalidatePath } from 'next/cache';
import { wrapResponse } from '@/helper/api-helper';

import { TFilter } from '@/types/common.type';
import { TProductFamily } from '@/types/product.type';
import { productFamiliesApi } from '@/services/api';

export async function productFamilyCreateAction(
  data: Omit<TProductFamily, 'id'>
) {
  try {
    const resp = await productFamiliesApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productFamilyUpdateAction(
  id: number,
  data: Omit<TProductFamily, 'id'>
) {
  try {
    const resp = await productFamiliesApi.update(id, data);
    if (resp.code === 200) {
      revalidatePath(`/product-families/${id}/edit`);
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productFamilyDeleteAction(id: number) {
  try {
    const resp = await productFamiliesApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/product-families');
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productFamiliesExportAction({ page, limit }: TFilter) {
  try {
    const resp = await productFamiliesApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
