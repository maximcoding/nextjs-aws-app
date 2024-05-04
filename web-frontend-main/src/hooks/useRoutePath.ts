import { useRouter } from 'next/router';
import { PATH_AUTH, ROOTS_AUTH, ROOTS_DASHBOARD } from '../routes/paths';

const PROTECTED_ROUTES = [ROOTS_DASHBOARD];
const UNPROTECTED_ROUTES = [ROOTS_AUTH];

export const isVerifyPath = (pathname: string) => pathname?.includes(PATH_AUTH.verify);
export const isTermsPath = (pathname: string) => pathname?.includes(PATH_AUTH.terms);
export const isLoginPath = (pathname: string) => pathname?.includes(PATH_AUTH.login);
export const isRegistrationPath = (pathname: string) => pathname?.includes(PATH_AUTH.register);
export const isResetPasswordPath = (pathname: string) =>
  pathname?.includes(PATH_AUTH.resetPassword);

export const isProtectedPath = (pathname: string) =>
  PROTECTED_ROUTES.some((url: string) => pathname?.includes(url));
export const isUnProtectedPath = (pathname: string) =>
  UNPROTECTED_ROUTES.some((url: string) => pathname?.includes(url));

export const useRoutePath = () => {
  const router = useRouter();
  return {
    isUnProtectedPath: isUnProtectedPath(router.pathname),
    isProtectedPath: isProtectedPath(router.pathname),
    isVerifyRoute: isVerifyPath(router.pathname),
    isTermsRoute: isTermsPath(router.pathname),
    isLoginRoute: isLoginPath(router.pathname),
    isRegistrationRoute: isRegistrationPath(router.pathname),
    isResetPasswordRoute: isResetPasswordPath(router.pathname),
  };
};
