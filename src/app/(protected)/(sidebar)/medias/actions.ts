'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TAttribute } from '@/types/attribute.type';
import { attributeGroupsApi, attributesApi } from '@/services/api';

export async function attributeCreateAction(data: TAttribute) {
  try {
    const resp = await attributesApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeUpdateAction(id: number, data: TAttribute) {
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
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getAttributeGroupsWithNameAction(name: string) {
  try {
    const resp = await attributeGroupsApi.list({ name });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
