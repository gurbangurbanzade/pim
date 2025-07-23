'use server';

import { revalidatePath } from 'next/cache';

import { TAttribute } from '@/types/attribute.type';
import {
  attributeGroupsApi,
  attributesApi,
  attributeValuesApi
} from '@/services/api';

export async function attributeCreateAction(
  data:
    | Omit<TAttribute, 'attributeGroups'>
    | { attributeGroups: { id: number }[] }
) {
  try {
    const resp = await attributesApi.create(data);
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

export async function attributeUpdateAction(
  id: number,
  data:
    | Omit<TAttribute, 'attributeGroups'>
    | { attributeGroups: { id: number }[] }
) {
  try {
    const resp = await attributesApi.update(id, data);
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

export async function attributeDeleteAction(id: number) {
  try {
    const resp = await attributesApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/attributes');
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

export async function getAttributeGroupsWithNameAction(name: string) {
  try {
    const resp = await attributeGroupsApi.list({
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

export async function attributeValueCreateAction(data: {
  attributeId: number;
  value:
    | { value: string; locale: string }[]
    | {
        value: { value: string; locale: string }[];
      }[];
}) {
  try {
    const resp = await attributeValuesApi.create({
      ...data,
      entityType: 'attribute',
      entityId: data.attributeId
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
export async function attributeValueUpdateAction(
  id: number,
  data: {
    attributeId: number;
    value: { value: string; locale: string }[];
  }
) {
  try {
    const resp = await attributeValuesApi.update(id, {
      ...data,
      entityType: 'attribute',
      entityId: data.attributeId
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

export async function attributeValueDeleteAction(id: number) {
  try {
    const resp = await attributeValuesApi.remove(id);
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
