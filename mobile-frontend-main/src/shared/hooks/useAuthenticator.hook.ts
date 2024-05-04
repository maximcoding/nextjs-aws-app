import { useCallback, useState } from 'react';

import { AuthenticatorAction } from '../../types/authenticator';
import { TranslationId } from '../../types/translations';
import authenticationEvents from '../../utils/authenticationEvents';
import authenticator from '../../utils/authenticator';
import useScreenChangeCleanupEffect from './useScreenChangeCleanupEffect';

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
  const [error, setError] = useState<
    Partial<Record<AuthenticatorAction, TranslationId | null>>
  >({});
  const setAuthError = useCallback(
    (authAction: AuthenticatorAction, errorMessage: TranslationId | null) =>
      setError((prevState) => ({ ...prevState, [authAction]: errorMessage })),
    []
  );

  const [isLoading, setIsLoading] = useState<
    Partial<Record<AuthenticatorAction, boolean>>
  >({});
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
    }, [
      setIsAuthLoading,
      onSignInSuccess,
      onAutoSignInSuccess,
      onAutoSignInError,
    ])
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!email || !password) {
        return;
      }

      setAuthError('signIn', null);
      setIsAuthLoading('signIn', true);

      const authResult = await authenticator.signIn(email, password);

      setIsAuthLoading('signIn', false);

      if (authResult && authResult.isError) {
        if (
          authResult.code === 'AccountNotVerifiedError' &&
          onSignInNotVerifiedAccount
        ) {
          onSignInNotVerifiedAccount(email);
          return;
        }

        setAuthError('signIn', authResult.message);
        return;
      }
    },
    [setIsAuthLoading, setAuthError, onSignInNotVerifiedAccount]
  );

  const forgotPassword = useCallback(
    async (email: string) => {
      if (!email) {
        return;
      }

      setIsAuthLoading('forgotPassword', true);

      await authenticator.forgotPassword(email);

      setIsAuthLoading('forgotPassword', false);

      if (onSendResetPasswordCodeSuccess) {
        onSendResetPasswordCodeSuccess();
      }
    },
    [setIsAuthLoading, onSendResetPasswordCodeSuccess]
  );

  const confirmForgotPassword = useCallback(
    async (email: string, code: string, password: string) => {
      if (!email || !code || !password) {
        return;
      }

      setIsAuthLoading('confirmForgotPassword', true);
      setAuthError('confirmForgotPassword', null);

      const authResult = await authenticator.confirmForgotPassword(
        email,
        code,
        password
      );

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
    [
      setIsAuthLoading,
      setAuthError,
      onResetPasswordCodeError,
      onResetPasswordSuccess,
    ]
  );

  const getCurrentUser = useCallback(async () => {
    return await authenticator.currentAuthenticatedUser();
  }, []);

  const signUp = useCallback(
    async ({
      email,
      firstName,
      lastName,
      password,
      phoneNumber,
      phonePrefix,
      countryCode,
    }: SignUpParams) => {
      if (
        !email ||
        !password ||
        !firstName ||
        !lastName ||
        !phoneNumber ||
        !phonePrefix
      ) {
        return;
      }

      setIsAuthLoading('signUp', true);
      setAuthError('signUp', null);

      const signUpResult = await authenticator.signUp({
        email,
        password,
        phoneNumber,
        phonePrefix,
        firstName,
        lastName,
        countryCode,
      });

      setIsAuthLoading('signUp', false);

      if (signUpResult && signUpResult.isError) {
        setAuthError('signUp', signUpResult.message);

        return;
      }

      if (onSignUpSuccess) {
        onSignUpSuccess();
      }
    },
    [setIsAuthLoading, setAuthError, onSignUpSuccess]
  );

  const resendSignUpCode = useCallback(async (email: string) => {
    if (!email) {
      return;
    }

    await authenticator.resendSignUp(email);
  }, []);

  const confirmSignUp = useCallback(
    async (email: string, code: string) => {
      if (!email || !code) {
        return;
      }

      setIsAuthLoading('confirmSignUp', true);
      setAuthError('confirmSignUp', null);

      const confirmResult = await authenticator.confirmSignUp(email, code);

      if (confirmResult && confirmResult.isError) {
        setIsAuthLoading('confirmSignUp', false);
        setAuthError('confirmSignUp', confirmResult.message);
      }
    },
    [setIsAuthLoading, setAuthError]
  );

  const signOut = useCallback(async () => {
    setIsAuthLoading('signOut', true);
    await authenticator.signOut();
    setIsAuthLoading('signOut', false);
  }, [setIsAuthLoading]);

  const signInWithGoogle = useCallback(async () => {
    await authenticator.signInWithGoogle();
  }, []);

  const signInWithFacebook = useCallback(async () => {
    await authenticator.signInWithFacebook();
  }, []);

  const deleteAccount = useCallback(async () => {
    setIsAuthLoading('deleteAccount', true);
    setAuthError('deleteAccount', null);

    const deleteResult = await authenticator.deleteAccount();

    if (deleteResult && deleteResult.isError) {
      setAuthError('deleteAccount', deleteResult.message);
    }

    setIsAuthLoading('deleteAccount', false);
  }, [setIsAuthLoading, setAuthError]);

  return {
    error,
    isLoading,
    signIn,
    signInWithFacebook,
    signInWithGoogle,
    forgotPassword,
    confirmForgotPassword,
    getCurrentUser,
    signUp,
    resendSignUpCode,
    confirmSignUp,
    signOut,
    deleteAccount,
  };
};

export default useAuthenticator;
