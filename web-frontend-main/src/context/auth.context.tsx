/* eslint-disable */
import { createContext, useEffect, useReducer, useCallback, useMemo, ReactNode } from 'react';
import { CognitoHostedUIIdentityProvider } from '@aws-amplify/auth';
import { Amplify, withSSRContext } from 'aws-amplify';
import {
  ActionMapType,
  AuthStateType,
  AuthUserType,
  AuthContextType,
  SignInErrorCode,
  ConfirmForgotPasswordErrorCode,
  CognitoUser,
} from '../auth/types';

import { TranslationId } from '../types/translations';
import awsExports from '@/aws-exports';
import { useRoutePath } from '@/src/hooks/useRoutePath';
import { DynamicStatisticsProvider, DynamicUserProfileProvider } from '@/src/context/index';
import { FacebookProvider } from 'react-facebook';
import envProvider from '@/src/utils/envProvider';
import { SocialProvider } from '@/src/context/social.context';

type AuthError = {
  code: string;
  message: string;
};

Amplify.configure({ ...awsExports, ssr: true });

enum Types {
  AUTH = 'AUTH',
  REGISTER = 'REGISTER',
  LOGOUT = 'LOGOUT',
}

type Payload = {
  [Types.AUTH]: {
    isAuthenticated: boolean;
    user: AuthUserType;
  };
  [Types.LOGOUT]: undefined;
};

type ActionsType = ActionMapType<Payload>[keyof ActionMapType<Payload>];

const INITIAL_AUTH_STATE: AuthStateType = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
};

const AuthReducer = (state: AuthStateType, action: ActionsType) => {
  switch (action.type) {
    case Types.AUTH:
      return {
        isInitialized: true,
        isAuthenticated: action.payload.isAuthenticated,
        user: action.payload.user,
      };
    case Types.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
      };
    default:
      return state;
  }
};

export const AuthContext = createContext<AuthContextType | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const { Auth } = withSSRContext();
  const [state, dispatch] = useReducer(AuthReducer, INITIAL_AUTH_STATE);

  const getSession = useCallback(async () => {
    try {
      const userData = await Auth.currentAuthenticatedUser();
      const cognitoUser = {
        userId: userData.attributes.sub,
        email: userData.attributes.email,
        firstName: userData.attributes.given_name,
        lastName: userData.attributes.family_name,
        phoneNumber: userData.attributes.phone_number,
        emailVerified: userData.attributes.email_verified,
        phoneVerified: userData.attributes.phone_number_verified,
      };

      return dispatch({
        type: Types.AUTH,
        payload: {
          isAuthenticated: true,
          user: {
            ...cognitoUser,
            displayName: cognitoUser.firstName,
            role: 'admin',
          },
        },
      });
    } catch {
      return dispatch({
        type: Types.AUTH,
        payload: {
          isAuthenticated: false, // registered but logged in || registered & not verified
          user: null,
        },
      });
    }
  }, []);
  const initialize = useCallback(async () => {
    try {
      return await getSession();
    } catch {
      return dispatch({
        type: Types.AUTH,
        payload: {
          isAuthenticated: false,
          user: null,
        },
      });
    }
  }, [getSession]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // We make sure to handle the user update here, but return the resolve value in order for our components to be
  // able to chain additional `.then()` logic. Additionally, we `.catch` the error and "enhance it" by providing
  // a message that our React components can use.

  const currentAuthenticatedUser = useCallback(async () => {
    try {
      const userData = await Auth.currentAuthenticatedUser();
      return {
        userId: userData.attributes.sub,
        email: userData.attributes.email,
        firstName: userData.attributes.given_name,
        lastName: userData.attributes.family_name,
        phoneNumber: userData.attributes.phone_number,
        emailVerified: userData.attributes.email_verified,
        phoneVerified: userData.attributes.phone_number_verified,
      };
    } catch {
      // suppress the error for now
      return null;
    }
  }, []);

  // LOGIN
  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        await Auth.signIn(email, password);
        return await getSession();
      } catch (error) {
        const errorMessageSanitizer = (errorCode: string): TranslationId => {
          switch (errorCode) {
            case 'UserNotFoundException':
            case 'NotAuthorizedException': // thrown when email exists but the password is incorrect
              return 'signIn_errors_invalidCredentials';
            default:
              return 'signIn_errors_operationFailed';
          }
        };

        const codeMapper = (errorCode: string): SignInErrorCode => {
          switch (errorCode) {
            case 'UserNotConfirmedException':
              return 'AccountNotVerifiedError';
            default:
              return 'GeneralError';
          }
        };

        const typedError = error as AuthError;

        return {
          isError: true,
          message: errorMessageSanitizer(typedError?.code),
          code: codeMapper(typedError?.code),
        };
      }
    },
    [currentAuthenticatedUser]
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      phoneNumber: string,
      phonePrefix: string,
      firstName: string,
      lastName: string,
      countryCode: string | null
    ) => {
      try {
        return await Auth.signUp({
          username: email,
          password,
          attributes: {
            given_name: firstName,
            family_name: lastName,
            phone_number: phoneNumber,
            'custom:dialing_code': phonePrefix,
            'custom:country_code': countryCode,
          },
          autoSignIn: {
            enabled: true,
          },
        });
      } catch (error) {
        const errorMessageSanitizer = (errorCode: string): TranslationId => {
          switch (errorCode) {
            case 'UsernameExistsException':
              return 'signUp_errors_emailTaken';
            case 'InvalidPasswordException':
              return 'signUp_errors_invalidPassword';
            default:
              return 'signUp_errors_operationFailed';
          }
        };

        const typedError = error as AuthError;

        return {
          isError: true,
          message: errorMessageSanitizer(typedError?.code),
        };
      }
    },
    []
  );

  // LOGOUT
  const signOut = useCallback(async () => {
    try {
      dispatch({
        type: Types.LOGOUT,
      });
      await Auth.signOut();
    } catch {
      // suppress the error
    }
  }, []);
  const forgotPassword = useCallback(async (email: string) => {
    try {
      await Auth.forgotPassword(email);
    } catch {
      // suppress the error
    }
  }, []);
  const confirmForgotPassword = useCallback(
    async (email: string, code: string, password: string) => {
      try {
        await Auth.forgotPasswordSubmit(email, code, password);
      } catch (error) {
        const errorMessageSanitizer = (errorCode: string): TranslationId => {
          switch (errorCode) {
            case 'CodeMismatchException':
              return 'resetPassword_errors_wrongCode';
            case 'ExpiredCodeException':
              return 'resetPassword_errors_codeExpired';
            case 'LimitExceededException':
              return 'resetPassword_errors_limitExceeded';
            case 'InvalidPasswordException':
              return 'resetPassword_errors_invalidPassword';
            default:
              return 'resetPassword_errors_operationFailed';
          }
        };

        const codeMapper = (errorCode: string): ConfirmForgotPasswordErrorCode => {
          switch (errorCode) {
            case 'CodeMismatchException':
            case 'ExpiredCodeException':
              return 'CodeError';
            default:
              return 'GeneralError';
          }
        };

        const typedError = error as AuthError;

        return {
          isError: true,
          message: errorMessageSanitizer(typedError?.code),
          code: codeMapper(typedError?.code),
        };
      }
    },
    []
  );
  const resendSignUp = useCallback(async (email: string) => {
    try {
      await Auth.resendSignUp(email);
    } catch {
      // suppress the error
    }
  }, []);
  const confirmSignUp = useCallback(async (email: string, code: string) => {
    try {
      await Auth.confirmSignUp(email, code);
    } catch (error) {
      const errorMessageSanitizer = (errorCode: string): TranslationId => {
        switch (errorCode) {
          case 'CodeMismatchException':
            return 'confirmSignUp_errors_wrongCode';
          case 'ExpiredCodeException':
            return 'confirmSignUp_errors_codeExpired';
          default:
            return 'confirmSignUp_errors_operationFailed';
        }
      };

      const typedError = error as AuthError;

      return {
        isError: true,
        message: errorMessageSanitizer(typedError?.code),
      };
    }
  }, []);
  const signInWithGoogle = useCallback(async () => {
    try {
      await Auth.federatedSignIn({
        provider: CognitoHostedUIIdentityProvider.Google,
      });
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId => 'signIn_error_googleOperationFailed';

      // TODO: Investigate errors
      // const typedError = error as any;

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  }, []);
  const signInWithFacebook = useCallback(async () => {
    try {
      const res = await Auth.federatedSignIn({
        provider: CognitoHostedUIIdentityProvider.Facebook,
      });
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId => 'signIn_error_facebookOperationFailed';

      // TODO: Investigate errors
      // const typedError = error as any;

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  }, []);
  const deleteAccount = useCallback(async () => {
    try {
      await Auth.deleteUser();
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId => 'deleteAccount_errors_operationFailed';

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  }, []);
  const updateUserAttributes = async (firstName: string, lastName: string) => {
    try {
      const user = await Auth.currentAuthenticatedUser();
      return await Auth.updateUserAttributes(user, {
        given_name: firstName,
        family_name: lastName,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const memoizedValue = useMemo(
    () => ({
      isInitialized: state.isInitialized,
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      signIn,
      signUp,
      signOut,
      currentAuthenticatedUser,
      forgotPassword,
      confirmForgotPassword,
      resendSignUp,
      confirmSignUp,
      signInWithGoogle,
      signInWithFacebook,
      deleteAccount,
      updateUserAttributes,
    }),
    [
      state.isAuthenticated,
      state.isInitialized,
      state.user,
      signIn,
      signUp,
      signOut,
      currentAuthenticatedUser,
      forgotPassword,
      confirmForgotPassword,
      resendSignUp,
      confirmSignUp,
      signInWithGoogle,
      signInWithFacebook,
      deleteAccount,
      updateUserAttributes,
    ]
  );
  const { isProtectedPath } = useRoutePath();
  if (isProtectedPath) {
    return (
      <AuthContext.Provider value={memoizedValue}>
        <DynamicUserProfileProvider>
          <DynamicStatisticsProvider>
            <FacebookProvider appId={envProvider.fbPluginAppIdDev}>
              <SocialProvider>{children}</SocialProvider>
            </FacebookProvider>
          </DynamicStatisticsProvider>
        </DynamicUserProfileProvider>
      </AuthContext.Provider>
    );
  }
  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
