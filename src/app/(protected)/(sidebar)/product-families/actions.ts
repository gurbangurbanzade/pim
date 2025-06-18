'use server';

import { revalidatePath } from 'next/cache';

import { TProductFamily } from '@/types/product.type';
import { productFamiliesApi, productsApi } from '@/services/api';

export async function productFamilyCreateAction(
  data: Omit<TProductFamily, 'id'>
) {
  try {
    const resp = await productFamiliesApi.create(data);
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
export async function productFamilyUpdateAction(
  id: number,
  data: Omit<TProductFamily, 'id'>
) {
  try {
    const resp = await productFamiliesApi.update(id, data);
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

export async function productFamilyDeleteAction(id: number) {
  try {
    const resp = await productFamiliesApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/product-families');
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
