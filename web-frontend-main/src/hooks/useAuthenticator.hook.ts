/* eslint-disable */
import { useCallback, useState } from 'react';
import { AuthenticatorAction } from '../types/authenticator';
import { TranslationId } from '../types/translations';
import authenticationEvents from '../auth/AuthEvents';
import useScreenChangeCleanupEffect from './useScreenChangeCleanupEffect';
import { ErrorResponse, SignUpResponse } from '../auth/types';
import { appLocalStorage } from '../utils/localStorage';
import Cookies from 'universal-cookie';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';

interface UseAuthenticatorProps {
  onSignInSuccess?: () => void;
  onSignInNotVerifiedAccount?: (email: string) => void;
  onSendResetPasswordCodeSuccess?: () => void;
  onResetPasswordCodeError?: (errorMessage: TranslationId) => void;
  onResetPasswordSuccess?: () => void;
  onSignUpSuccess?: () => void;
  onAutoSignInSuccess?: () => void;
  onAutoSignInError?: () => void;
}

type SignUpParams = {
  email: string;
  password: string;
  phoneNumber: string;
  phonePrefix: string;
  firstName: string;
  lastName: string;
  countryCode: string;
};

const useAuthenticator = ({
  onSignInSuccess,
  onSignInNotVerifiedAccount,
  onSendResetPasswordCodeSuccess,
  onResetPasswordCodeError,
  onResetPasswordSuccess,
  onSignUpSuccess,
  onAutoSignInSuccess,
  onAutoSignInError,
}: UseAuthenticatorProps = {}) => {
  const [error, setError] = useState<Partial<Record<AuthenticatorAction, TranslationId | null>>>(
    {}
  );
  const {
    signUp,
    confirmSignUp,
    signIn,
    forgotPassword,
    confirmForgotPassword,
    resendSignUp,
    currentAuthenticatedUser,
    signOut,
  } = useAuthContext();
  const setAuthError = useCallback(
    (authAction: AuthenticatorAction, errorMessage: TranslationId | null) =>
      setError((prevState) => ({ ...prevState, [authAction]: errorMessage })),
    []
  );

  const [isLoading, setIsLoading] = useState<Partial<Record<AuthenticatorAction, boolean>>>({});
  const setIsAuthLoading = useCallback(
    (authAction: AuthenticatorAction, loadingState: boolean) =>
      setIsLoading((prevState) => ({
        ...prevState,
        [authAction]: loadingState,
      })),
    []
  );

  useScreenChangeCleanupEffect(
    useCallback(() => {
      const authEvents = authenticationEvents({
        onSignIn: () => {
          setIsAuthLoading('signIn', false);
          if (onSignInSuccess) {
            onSignInSuccess();
          }
        },
        onSignOut: () => {
          setIsAuthLoading('signOut', false);
          appLocalStorage.clear();
        },
        onAutoSignInSuccess: () => {
          // stop loading when auto sign in passes after sign up confirm
          setIsAuthLoading('confirmSignUp', true);
          if (onAutoSignInSuccess) {
            onAutoSignInSuccess();
          }
        },
        onAutoSignInFailure: () => {
          setIsAuthLoading('signIn', false);
          if (onAutoSignInError) {
            onAutoSignInError();
          }
        },
      });

      return () => authEvents.clear();
    }, [setIsAuthLoading, onSignInSuccess, onAutoSignInSuccess, onAutoSignInError])
  );

  const _signIn = useCallback(
    async (email: string, password: string) => {
      if (!email || !password) {
        return;
      }

      setAuthError('signIn', null);
      setIsAuthLoading('signIn', true);

      const authResult = await signIn(email, password);
      setIsAuthLoading('signIn', false);

      if (authResult && authResult.isError) {
        if (authResult.code === 'AccountNotVerifiedError' && onSignInNotVerifiedAccount) {
          onSignInNotVerifiedAccount(email);
          return;
        }
        setAuthError('signIn', authResult.message);
        return;
      }
      appLocalStorage.setItem('email', email);
    },
    [setIsAuthLoading, setAuthError, onSignInNotVerifiedAccount]
  );

  const _forgotPassword = useCallback(
    async (email: string) => {
      if (!email) {
        return;
      }

      setIsAuthLoading('forgotPassword', true);

      await forgotPassword(email);

      setIsAuthLoading('forgotPassword', false);

      if (onSendResetPasswordCodeSuccess) {
        sessionStorage.setItem('email', email);
        onSendResetPasswordCodeSuccess();
      }
    },
    [setIsAuthLoading, onSendResetPasswordCodeSuccess]
  );

  const _confirmForgotPassword = useCallback(
    async (email: string, code: string, password: string) => {
      if (!email || !code || !password) {
        return;
      }

      setIsAuthLoading('confirmForgotPassword', true);
      setAuthError('confirmForgotPassword', null);

      const authResult = await confirmForgotPassword(email, code, password);

      setIsAuthLoading('confirmForgotPassword', false);

      if (authResult && authResult.isError) {
        if (authResult.code === 'CodeError' && onResetPasswordCodeError) {
          onResetPasswordCodeError(authResult.message);
        } else {
          setAuthError('confirmForgotPassword', authResult.message);
        }

        return;
      }

      if (onResetPasswordSuccess) {
        onResetPasswordSuccess();
      }
    },
    [setIsAuthLoading, setAuthError, onResetPasswordCodeError, onResetPasswordSuccess]
  );

  const _getCurrentUser = useCallback(async () => {
    return await currentAuthenticatedUser();
  }, []);

  const _signUp = useCallback(
    async ({
      email,
      firstName,
      lastName,
      password,
      phoneNumber,
      phonePrefix,
      countryCode,
    }: SignUpParams) => {
      if (!email || !password || !firstName || !lastName || !phoneNumber || !phonePrefix) {
        return;
      }

      setIsAuthLoading('signUp', true);
      setAuthError('signUp', null);

      const signUpResult = await signUp(
        email,
        password,
        phoneNumber,
        phonePrefix,
        firstName,
        lastName,
        countryCode
      );

      setIsAuthLoading('signUp', false);

      if ((signUpResult as ErrorResponse)?.isError) {
        setAuthError('signUp', (signUpResult as ErrorResponse).message);
        return;
      }

      let signUpData = signUpResult as SignUpResponse;
      if (signUpData) {
        const username = signUpData.user.username;
        const cookies = new Cookies();
        cookies.set('email', username, { httpOnly: true });
        appLocalStorage.setItem('email', username);
      }

      if (onSignUpSuccess) {
        onSignUpSuccess();
      }
    },
    [setIsAuthLoading, setAuthError, onSignUpSuccess]
  );

  const _resendSignUpCode = useCallback(async (email: string) => {
    if (!email) {
      return;
    }
    await resendSignUp(email);
  }, []);

  const _confirmSignUp = useCallback(
    async (email: string, code: string) => {
      if (!email || !code) {
        return;
      }
      setIsAuthLoading('confirmSignUp', true);
      setAuthError('confirmSignUp', null);

      const confirmResult = await confirmSignUp(email, code);

      if (confirmResult && confirmResult.isError) {
        setIsAuthLoading('confirmSignUp', false);
        setAuthError('confirmSignUp', confirmResult.message);
      }
    },
    [setIsAuthLoading, setAuthError]
  );

  const _signOut = useCallback(async () => {
    setIsAuthLoading('signOut', true);
    return await signOut();
  }, [setIsAuthLoading]);

  const _signInWithGoogle = useCallback(async () => {}, []);

  const _signInWithFacebook = useCallback(async () => {}, []);

  const _deleteAccount = useCallback(async () => {
    setIsAuthLoading('deleteAccount', true);
    setAuthError('deleteAccount', null);
    // if (isError) {
    //   setAuthError('deleteAccount', deleteResult.message);
    // }
    setIsAuthLoading('deleteAccount', false);
  }, [setIsAuthLoading, setAuthError]);

  return {
    error,
    isLoading,
    signIn: _signIn,
    signInWithFacebook: _signInWithFacebook,
    signInWithGoogle: _signInWithGoogle,
    forgotPassword: _forgotPassword,
    confirmForgotPassword: _confirmForgotPassword,
    getCurrentUser: _getCurrentUser,
    signUp: _signUp,
    resendSignUpCode: _resendSignUpCode,
    confirmSignUp: _confirmSignUp,
    signOut: _signOut,
    deleteAccount: _deleteAccount,
  };
};

export default useAuthenticator;
