import { redirect } from 'next/navigation';
import { deleteCookie } from 'cookies-next';

import { DEFAULT_LOCALE } from '@/constants';

import { getCookieByName, getTokenFromCookies } from './auth-helper';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const location =
  typeof window !== 'undefined' ? window.location.pathname : 'unknown';

async function handleResponse(response: Response) {
  if (!response.ok) {
    if (response.status === 401) {
      deleteCookie('token', { path: '/' });
      const redirectUrl =
        process.env.NODE_ENV === 'development'
          ? 'http://localhost:3000/auth/login'
          : 'https://login.machinarium.dev/logout';
      if (typeof window !== 'undefined') {
        window.location.href = redirectUrl;
        return;
      }
      redirect(redirectUrl);
    }

    const error = await response.json();
    return Promise.reject(error);
  }

  return response.json();
}

export async function get(url: string, config: RequestInit = {}) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();

  try {
    const response = await fetch(`${API_URL}${url}`, {
      method: 'GET',
      headers: {
        language,
        'Accept-Language': language,
        'X-Location': location,
        ...config.headers,
        ...(token ? { token: `${token}` } : {})
      },
      ...config
    });
    const result = await handleResponse(response);
    logRequest('GET', url, null, result);
    return result;
  } catch (error) {
    console.error('Failed to parse response body as JSON:', error);
    return null;
  }
}

export async function post(url: string, data: any, config: RequestInit = {}) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();
  const response = await fetch(`${API_URL}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      ...(token ? { token: `${token}` } : {}),
      ...config.headers
    },
    body: JSON.stringify(data),
    ...config
  });

  const result = await handleResponse(response);
  logRequest('POST', url, data, result);
  return result;
}

export async function postFormData(
  url: string,
  data: FormData,
  config: RequestInit = {}
) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();
  const response = await fetch(`${API_URL}${url}`, {
    method: 'POST',
    headers: {
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      ...(token ? { token: `${token}` } : {}),
      ...config.headers
    },
    body: data,
    ...config
  });
  const result = await handleResponse(response);
  const payload =
    data instanceof FormData ? Object.fromEntries(data.entries()) : data;
  logRequest('POST_FORM', url, payload, result);
  return result;
}

export async function put(url: string, data: any, config: RequestInit = {}) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();

  const response = await fetch(`${API_URL}${url}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      ...(token ? { token: `${token}` } : {}),
      ...config.headers
    },
    body: JSON.stringify(data),
    ...config
  });
  const result = await handleResponse(response);
  logRequest('PUT', url, data, result);
  return result;
}

export async function putFormData(
  url: string,
  data: FormData,
  config: RequestInit = {}
) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();
  const response = await fetch(`${API_URL}${url}`, {
    method: 'PUT',
    body: data,
    ...config,
    headers: {
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      token: `${token}`,
      ...config.headers
    }
  });
  const result = await handleResponse(response);
  const payload =
    data instanceof FormData ? Object.fromEntries(data.entries()) : data;
  logRequest('PUT_FORM', url, payload, result);
  return result;
}

export async function patch(url: string, data: any, config: RequestInit = {}) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();
  const response = await fetch(`${API_URL}${url}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      ...(token ? { token: `${token}` } : {}),
      ...config.headers
    },
    body: JSON.stringify(data),
    ...config
  });
  const result = await handleResponse(response);
  logRequest('PATCH', url, data, result);
  return result;
}

export async function del(url: string, config: RequestInit = {}) {
  const language = (await getCookieByName('locale')) || DEFAULT_LOCALE;
  const token = await getTokenFromCookies();
  const response = await fetch(`${API_URL}${url}`, {
    method: 'DELETE',
    headers: {
      'Accept-Language': language,
      language: language,
      'X-Location': location,
      ...(token ? { token: `${token}` } : {}),
      ...config.headers
    },
    ...config
  });
  const result = await handleResponse(response);
  logRequest('DELETE', url, null, result);
  return result;
}

type ApiResponse<T = any> = {
  status: number;
  success: boolean;
  message: string;
  data?: T;
  error?: any;
};

export function wrapResponse<T = any>(
  input: {
    code?: number;
    status?: number;
    data?: any;
    error?: any;
    message?: string;
  },
  isError: boolean = false
): ApiResponse<T> {
  if (isError) {
    const errorData = input?.error?.data ?? input?.data ?? {};
    const message =
      input?.error?.message ||
      input?.message ||
      input?.error?.data?.message ||
      Object.values(errorData).flat?.().join?.(' ') ||
      'Bilinmeyen bir hata oluştu';

    return {
      status: input?.error?.code || input?.status || 500,
      success: false,
      message,
      error: input?.error
    };
  } else {
    const message =
      input?.data?.message || input?.message || 'İşlem başarıyla tamamlandı';

    return {
      status: input?.status || input?.code || 200,
      success: true,
      message,
      data: input?.data
    };
  }
}

function logRequest(method: string, url: string, payload: any, response: any) {
  // if (process.env.NODE_ENV !== 'development') return;
  console.log(
    `[${method.toUpperCase()}] ${url} - Payload:`,
    payload,
    '- Response:',
    response
  );
}
