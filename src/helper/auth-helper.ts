export function getTokenFromCookiesClientSide(): string | null {
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(^| )token=([^;]+)/);

    return match ? match[2] : null;
  }
  return null;
}

export async function getTokenFromCookiesServerSide(): Promise<string | null> {
  const { cookies } = await import('next/headers');
  const token = (await cookies()).get('token');
  return token ? token.value : null;
}

export async function getTokenFromCookies(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return await getTokenFromCookiesServerSide();
  } else {
    return getTokenFromCookiesClientSide();
  }
}

export function deleteClientCookie(name: string) {
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}

export function getCookieByNameClientSide(name: string): string | null {
  const cookies = document.cookie.split('; ');
  for (const cookie of cookies) {
    const [key, value] = cookie.split('=');
    if (key === name) return decodeURIComponent(value);
  }
  return null;
}

export async function getCookieByNameServerSide(
  name: string
): Promise<string | null> {
  const { cookies } = await import('next/headers');
  const token = (await cookies()).get(name);
  return token ? token.value : null;
}

export async function getCookieByName(name: string): Promise<string | null> {
  if (typeof window === 'undefined') {
    return await getCookieByNameServerSide(name);
  } else {
    return getCookieByNameClientSide(name);
  }
}
