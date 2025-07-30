'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TLanguageSetting } from '@/types/language-settings.type';
import { TUser } from '@/types/user.type';
import { languageApi } from '@/services/api';

export async function languageCreateAction(data: TLanguageSetting) {
  try {
    const resp = await languageApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function languageUpdateAction(id: number, data: TUser) {
  try {
    const resp = await languageApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function languageDeleteAction(id: number) {
  try {
    const resp = await languageApi.remove(id);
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