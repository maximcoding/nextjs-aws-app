import { TranslationId } from '../types/translations';

export type ActionMapType<M extends { [index: string]: any }> = {
  [Key in keyof M]: M[Key] extends undefined
  ? {
    type: Key;
  }
  : {
    type: Key;
    payload: M[Key];
  };
};

export interface ErrorResponse<T = string> {
  isError: boolean;
  message: TranslationId;
  code?: T;
}

export interface SignUpResponse {
  codeDeliveryDetails: any;
  user: any;
  userSub: string;
  userConfirmed?: boolean;
}

export type ConfirmForgotPasswordErrorCode = 'CodeError' | 'GeneralError';
export type SignInErrorCode = 'AccountNotVerifiedError' | 'GeneralError';

export type CognitoUser = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  // TODO: Remove below
  emailVerified: boolean;
  phoneVerified: boolean;
};

export type AuthUserType = null | Record<string, any>;

export type AuthStateType = {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: AuthUserType;
};

// ----------------------------------------------------------------------

export type AuthContextType = {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: AuthUserType;
  signIn: (email: string, password: string) => Promise<ErrorResponse | void>;
  signUp: (
    email: string,
    password: string,
    phoneNumber: string,
    phonePrefix: string,
    firstName: string,
    lastName: string,
    countryCode: string | null
  ) => Promise<ErrorResponse | SignUpResponse>;
  signOut: () => Promise<void>;
  currentAuthenticatedUser: () => Promise<CognitoUser | null>;
  forgotPassword: (email: string) => Promise<void>;
  confirmForgotPassword: (
    email: string,
    code: string,
    password: string
  ) => Promise<ErrorResponse<ConfirmForgotPasswordErrorCode> | void>;
  confirmSignUp: (email: string, code: string) => Promise<ErrorResponse | void>;
  resendSignUp: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<ErrorResponse | void>;
  signInWithFacebook: () => Promise<ErrorResponse | void>;
  deleteAccount: () => Promise<ErrorResponse | void>;
  updateUserAttributes: (firstName: string, lastName: string) => Promise<ErrorResponse | void>
};
