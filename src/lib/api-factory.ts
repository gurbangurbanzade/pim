import {
  del,
  get,
  patch,
  post,
  postFormData,
  put,
  putFormData
} from '@/helper/api-helper';
import useSWR, { mutate } from 'swr';

export function createApi(endPoint: string) {
  return {
    list: (params?: Record<string, any>) => {
      const cleanedParams = Object.fromEntries(
        Object.entries(params ?? {}).filter(([_, value]) => value !== '')
      );
      const query = new URLSearchParams(cleanedParams).toString();
      return get(`${endPoint}?${query}`);
    },
    detail: (id: number | string) => get(`${endPoint}/${id}`),
    create: (data: any) => post(endPoint, data),
    update: (id: number | string, data: any) => put(`${endPoint}/${id}`, data),
    patch: (id: number | string, data: any) => patch(`${endPoint}/${id}`, data),
    remove: (id: number | string) => del(`${endPoint}/${id}`),
    custom: {
      post: (path: string, data: any) => post(`${endPoint}/${path}`, data),
      patch: (path: string, data: any) => patch(`${endPoint}/${path}`, data),
      put: (path: string, data: any) => put(`${endPoint}/${path}`, data),
      delete: (path: string) => del(`${endPoint}/${path}`),
      postForm: (path: string, data: any, config?: any) =>
        postFormData(`${endPoint}/${path}`, data, config),
      putForm: (id: string, data: any, config?: any) =>
        putFormData(`${endPoint}/${id}`, data, config),
      get: (path: string, params?: Record<string, any>, config?: any) => {
        const cleanedParams = Object.fromEntries(
          Object.entries(params ?? {}).filter(([_, value]) => value !== '')
        );
        const query = new URLSearchParams(cleanedParams).toString();
        return get(`${endPoint}/${path}?${query}`, { ...config });
      }
    }
  };
}

// swr hook client komponentler ucun

interface UseCrudOptions {
  query?: Record<string, any>;
  enabled?: boolean;
  headers?: any;
}

export function useApi(endpoint: string, options: UseCrudOptions = {}) {
  const { query = {}, enabled = true } = options;
  const queryString = new URLSearchParams(query).toString();
  const fullUrl = `${endpoint}?${queryString}`;

  const {
    data,
    error,
    isLoading,
    mutate: swrMutate
  } = useSWR(enabled ? fullUrl : null, () => get(fullUrl, options));

  const create = async (data: any) => {
    const res = await post(endpoint, data);
    await mutate(fullUrl);
    return res;
  };

  const update = async (id: number | string, data: any) => {
    const res = await put(`${endpoint}/${id}`, data);
    await mutate(fullUrl);
    return res;
  };

  const remove = async (id: number | string) => {
    const res = await del(`${endpoint}/${id}`);
    await mutate(fullUrl);
    return res;
  };

  const detail = async (id: number | string) => {
    return get(`${endpoint}/${id}`);
  };

  return {
    data,
    error,
    isLoading,
    create,
    update,
    remove,
    detail,
    refetch: () => mutate(fullUrl)
  };
}
