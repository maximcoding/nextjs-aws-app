import * as mockedAuthenticationEvents from './authenticationEvents';

export default {
  signIn: async (email: string, password: string) => {
    if (email === 'validEmail@valid.com' && password === 'validPassword') {
      (mockedAuthenticationEvents as any).triggers.triggerSignIn(); // eslint-disable-line @typescript-eslint/no-explicit-any
      return {
        username: 'Valid User',
        email: 'validEmail@valid.com',
      };
    }

    return { isError: true, message: 'signIn_errors_invalidCredentials' };
  },
  forgotPassword: async () => null,
  confirmForgotPassword: async (
    email: string,
    code: string,
    password: string
  ) => {
    if (email !== 'validEmail@valid.com') {
      return {
        isError: true,
        message: 'resetPassword_errors_operationFailed',
        code: 'GeneralError',
      };
    }

    if (code !== '123456') {
      return {
        isError: true,
        message: 'resetPassword_errors_wrongCode',
        code: 'CodeError',
      };
    }

    if (password !== 'validPassword123') {
      return {
        isError: true,
        message: 'resetPassword_errors_invalidPassword',
        code: 'GeneralError',
      };
    }

    return;
  },
  signInWithGoogle: async () => {
    (mockedAuthenticationEvents as any).triggers.triggerSignIn(); // eslint-disable-line @typescript-eslint/no-explicit-any
    return;
  },
  signInWithFacebook: async () => {
    (mockedAuthenticationEvents as any).triggers.triggerSignIn(); // eslint-disable-line @typescript-eslint/no-explicit-any
    return;
  },
};
