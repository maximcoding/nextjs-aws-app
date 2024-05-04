import { NextRequest, NextResponse } from 'next/server';
import { PATH_AUTH, PATH_DASHBOARD, ROOTS_DASHBOARD } from '@/src/routes/paths';
import { isLoginPath, isProtectedPath } from '@/src/hooks/useRoutePath';

/*
Could Be Problematic -> When user have multiple accounts -> cookies holds different accessToken
*/
const hasAccessToken = (req: NextRequest) => {
  const cookies = req.cookies.getAll();
  const foundIndex = cookies.findIndex((cookie) => cookie.name?.includes('accessToken'));
  return cookies[foundIndex]?.value;
};

export const config = {
  matcher: [`/${ROOTS_DASHBOARD}/:path*`],
};

/*
 * 1. AWS withSSRContext - cannot be injected here because of window ! ( NEXTJS ISSUE )
 * 2. middleware.ts file works only from src folder - cannot be moved !!
 * 3. You cannot access headers if you don't have their names .
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAuthenticated = hasAccessToken(req);
  if (isAuthenticated) {
    if (isLoginPath(pathname)) {
      const dashboard = new URL(PATH_DASHBOARD.root, req.url);
      return NextResponse.redirect(dashboard);
    }
  } else if (isProtectedPath(pathname)) {
    const login = new URL(PATH_AUTH.login, req.url);
    return NextResponse.redirect(login);
  }
  // if (req.nextUrl.pathname.includes('/register')) {
  //   const res = NextResponse.next();
  //   res.headers.append('Access-Control-Allow-Origin', '*');
  //   return res;
  // }
  return NextResponse.next();
}
