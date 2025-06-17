'use server';

import { TLanguageSetting } from '@/types/language-settings.type';
import { TUser } from '@/types/user.type';
import { languageSettingsApi } from '@/services/api';

export async function languageSettingsCreateAction(data: TLanguageSetting) {
  console.log(data, 'data in action');
  try {
    const resp = await languageSettingsApi.create(data);
    console.log(resp, 'resp in action');

    if (resp.code === 200) {
      return {
        status: resp.status,
        success: true,
        message: resp?.data?.message,
        data: resp?.data
      };
    }
  } catch (error: any) {
    // console.error('Error in languageSettingsCreateAction:', error);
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

export async function languageSettingsUpdateAction(id: number, data: TUser) {
  try {
    const resp = await languageSettingsApi.update(id, data);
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

export async function languageSettingsDeleteAction(id: number) {
  try {
    const resp = await languageSettingsApi.remove(id);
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
