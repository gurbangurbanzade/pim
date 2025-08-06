'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TRole } from '@/types/role.type';
import { rolesApi } from '@/services/api';

export async function roleCreateAction(data: TRole) {
  try {
    const resp = await rolesApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function roleUpdateAction(id: number, data: TRole) {
  try {
    const resp = await rolesApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function roleDeleteAction(id: number) {
  try {
    const resp = await rolesApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
