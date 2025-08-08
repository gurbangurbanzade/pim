'use server';

import { revalidatePath } from 'next/cache';
import { wrapResponse } from '@/helper/api-helper';

import { TAttributeGroup } from '@/types/attribute.type';
import { TFilter } from '@/types/common.type';
import { attributeGroupsApi, attributesApi } from '@/services/api';

export async function attributeGroupCreateAction(
  data: Omit<TAttributeGroup, 'attributes'>
) {
  try {
    const resp = await attributeGroupsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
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
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function addAttributeToAttributeGroupAction(
  id: number,
  data: { id: number; required: boolean }[]
) {
  try {
    const resp = await attributeGroupsApi.custom.post(`${id}/attribute`, {
      attributes: data
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeGroupDeleteAction(id: number) {
  try {
    const resp = await attributeGroupsApi.remove(id);
    if (resp.code === 200) {
      revalidatePath('/attribute-groups');
    }
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function getAttributesWithNameAction(name: string) {
  try {
    const resp = await attributesApi.list({
      name,
      limit: 100
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function attributeGroupsExportAction({ page, limit }: TFilter) {
  try {
    const resp = await attributeGroupsApi.custom.get(`/export`, {
      page,
      limit
    });
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
