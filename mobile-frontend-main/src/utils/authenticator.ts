import { CognitoHostedUIIdentityProvider } from '@aws-amplify/auth';
import { Auth } from 'aws-amplify';

import {
  Authenticator,
  ConfirmForgotPasswordErrorCode,
  SignInErrorCode,
} from '../types/authenticator';
import { TranslationId } from '../types/translations';

type AuthError = {
  code: string;
  message: string;
};

const authenticator: Authenticator = {
  signIn: async (email: string, password: string) => {
    try {
      await Auth.signIn(email, password);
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

  forgotPassword: async (email: string) => {
    try {
      await Auth.forgotPassword(email);
    } catch {
      // suppress the errors
    }
  },

  confirmForgotPassword: async (
    email: string,
    code: string,
    password: string
  ) => {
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

      const codeMapper = (
        errorCode: string
      ): ConfirmForgotPasswordErrorCode => {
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

  currentAuthenticatedUser: async () => {
    try {
      const userData = await Auth.currentAuthenticatedUser();

      return {
        userId: userData.attributes.sub,
        email: userData.attributes.email,
        firstName: userData.attributes.given_name,
        lastName: userData.attributes.family_name,
        phoneNumber: userData.attributes.phone_number,
      };
    } catch {
      // suppress the error for now
      return null;
    }
  },

  signUp: async ({
    email,
    password,
    phoneNumber,
    phonePrefix,
    firstName,
    lastName,
    countryCode,
  }) => {
    try {
      await Auth.signUp({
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

  confirmSignUp: async (email: string, code: string) => {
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
  },

  resendSignUp: async (email: string) => {
    try {
      await Auth.resendSignUp(email);
    } catch {
      // suppress the error
    }
  },

  signOut: async () => {
    try {
      await Auth.signOut();
    } catch {
      // suppress the error
    }
  },

  signInWithGoogle: async () => {
    try {
      await Auth.federatedSignIn({
        provider: CognitoHostedUIIdentityProvider.Google,
      });
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId =>
        'signIn_error_googleOperationFailed';

      // TODO: Investigate errors
      // const typedError = error as any;

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  },

  signInWithFacebook: async () => {
    try {
      await Auth.federatedSignIn({
        provider: CognitoHostedUIIdentityProvider.Facebook,
      });
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId =>
        'signIn_error_facebookOperationFailed';

      // TODO: Investigate errors
      // const typedError = error as any;

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  },

  deleteAccount: async () => {
    try {
      await Auth.deleteUser();
    } catch (error) {
      const errorMessageSanitizer = (): TranslationId =>
        'deleteAccount_errors_operationFailed';

      return {
        isError: true,
        message: errorMessageSanitizer(),
      };
    }
  },

  updateUser: async (params) => {
    try {
      if (!params.firstName && !params.lastName) {
        throw new Error('All required params missing');
      }

      const currentUser = await Auth.currentAuthenticatedUser();

      const updateData = {
        given_name: params.firstName,
        family_name: params.lastName,
      };

      await Auth.updateUserAttributes(currentUser, updateData);
    } catch (error) {
      return {
        isError: true,
        message: 'updateUser_errors_operationFailed',
      };
    }
  },
};

export default authenticator;
