'use server';

import { revalidatePath } from 'next/cache';

import { TAttributeGroup } from '@/types/attribute.type';
import { attributeGroupsApi, attributesApi } from '@/services/api';

export async function attributeGroupCreateAction(
  data: Omit<TAttributeGroup, 'attributes'>
) {
  try {
    const resp = await attributeGroupsApi.create(data);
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

export async function attributeGroupUpdateAction(
  id: number,
  data: Omit<TAttributeGroup, 'attributes'>
) {
  try {
    const resp = await attributeGroupsApi.update(id, data);
    if (resp.code === 200) {
      revalidatePath('/attribute-groups');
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

export async function addAttributeToAttributeGroupAction(
  id: number,
  data: number[]
) {
  try {
    console.log('data', data);

    const resp = await attributeGroupsApi.custom.post(`${id}/attribute`, {
      attributes: data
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

export async function attributeGroupDeleteAction(id: number) {
  try {
    const resp = await attributeGroupsApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/attribute-groups');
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

export async function getAttributesWithNameAction(name: string) {
  try {
    const resp = await attributesApi.list({
      name,
      limit: 100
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
