'use server';

import { revalidatePath } from 'next/cache';
import { wrapResponse } from '@/helper/api-helper';

import { TAttribute } from '@/types/attribute.type';
import { TFilter } from '@/types/common.type';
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
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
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
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeDeleteAction(id: number) {
  try {
    const resp = await attributesApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/attributes');
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getAttributeGroupsWithNameAction(name: string) {
  try {
    const resp = await attributeGroupsApi.list({
      name,
      limit: 100
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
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
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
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
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeValueDeleteAction(id: number) {
  try {
    const resp = await attributeValuesApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributesExportAction({ page, limit }: TFilter) {
  try {
    const resp = await attributesApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
