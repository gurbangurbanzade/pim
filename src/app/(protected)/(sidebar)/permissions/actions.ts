'use server';

import { TRole } from '@/types/role.type';
import { permissionsApi } from '@/services/api';

export async function permissionCreateAction(data: TRole) {
  try {
    const resp = await permissionsApi.create(data);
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
