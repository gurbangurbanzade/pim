import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { DEFAULT_LOCALE } from '@/constants';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token');
  const isAuthPage = request.nextUrl.pathname.startsWith('/auth/');

  const response = NextResponse.next();

  const locale = request.cookies.get('locale')?.value;

  if (!locale) {
    response.cookies.set('locale', DEFAULT_LOCALE, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365 // 1 il
    });
  }

  if (isAuthPage) {
    if (token?.value) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return response;
  }

  if (!token?.value) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    // Match all request paths except for:
    // - api routes
    // - static files
    // - favicon and public assets
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)'
  ]
};
