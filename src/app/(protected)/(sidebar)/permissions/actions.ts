'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TRole } from '@/types/role.type';
import { permissionsApi } from '@/services/api';

export async function permissionCreateAction(data: TRole) {
  try {
    const resp = await permissionsApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function productsExportAction() {
  try {
    const resp = await productsApi.custom.get(`/export`);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}