'use server';

import { languageApi, languageSettingsApi } from '@/services/api';

export async function languageAction() {
  try {
    const resp = await languageApi.list();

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
      status: error?.response?.status || 500,
      success: false,
      message: error?.data?.message,
      error: error
    };
  }
}

export async function languageSettingsAction() {
  try {
    const resp = await languageSettingsApi.list();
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
      status: error?.response?.status || 500,
      success: false,
      message: error?.data?.message,
      error: error
    };
  }
}
