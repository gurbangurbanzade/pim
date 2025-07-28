'use server';

import { wrapResponse } from '@/helper/api-helper';

import { TUser } from '@/types/user.type';
import { usersApi } from '@/services/api';

export async function userCreateAction(data: TUser) {
  try {
    const resp = await usersApi.create(data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function userUpdateAction(id: number, data: TUser) {
  try {
    const resp = await usersApi.update(id, data);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}

export async function userDeleteAction(id: number) {
  try {
    const resp = await usersApi.remove(id);
    return wrapResponse(resp);
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
