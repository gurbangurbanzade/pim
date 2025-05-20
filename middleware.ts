// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';

// export async function middleware(request: NextRequest) {
//   const token = request.cookies.get('token');
//   const isAuthPage = request.nextUrl.pathname.startsWith('/auth/');

//   if (isAuthPage) {
//     if (token?.value) {
//       return NextResponse.redirect(new URL('/', request.url));
//     }
//     return NextResponse.next();
//   }

//   if (!token?.value) {
//     return NextResponse.redirect(new URL('/auth/login', request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - api (API routes)
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * - public folder
//      */
//     '/((?!api|_next/static|_next/image|favicon.ico|public).*)'
//   ]
// };

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const DEFAULT_LOCALE = 'tr';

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
