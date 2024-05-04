import { TranslationId } from './translations';

interface ErrorResponse<T = string> {
  isError: boolean;
  message: TranslationId;
  code?: T;
}

export type ConfirmForgotPasswordErrorCode = 'CodeError' | 'GeneralError';
export type SignInErrorCode = 'AccountNotVerifiedError' | 'GeneralError';

export type CognitoUser = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
};

type UpdateUserParams = {
  firstName?: string;
  lastName?: string;
};

export interface Authenticator {
  signIn: (email: string, password: string) => Promise<ErrorResponse | void>;
  forgotPassword: (email: string) => Promise<void>;
  confirmForgotPassword: (
    email: string,
    code: string,
    password: string
  ) => Promise<ErrorResponse<ConfirmForgotPasswordErrorCode> | void>;
  currentAuthenticatedUser: () => Promise<CognitoUser | null>;
  signUp: ({
    email,
    password,
    phoneNumber,
    phonePrefix,
    firstName,
    lastName,
    countryCode,
  }: {
    email: string;
    password: string;
    phoneNumber: string;
    phonePrefix: string;
    firstName: string;
    lastName: string;
    countryCode: string | null;
  }) => Promise<ErrorResponse | void>;
  confirmSignUp: (email: string, code: string) => Promise<ErrorResponse | void>;
  resendSignUp: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<ErrorResponse | void>;
  signInWithFacebook: () => Promise<ErrorResponse | void>;
  deleteAccount: () => Promise<ErrorResponse | void>;
  updateUser: (params: UpdateUserParams) => Promise<ErrorResponse | void>;
}

export type AuthenticatorAction = keyof Authenticator;
