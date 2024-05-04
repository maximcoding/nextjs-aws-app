export default {
  signIn: {
    header: () =>
      // eslint-disable-next-line quotes
      element(by.text("Physical Store's Advertising")),

    // text
    loginErrorText: () =>
      element(by.text('Your credentials are incorrect, please try again')),

    // inputs
    emailInput: () => element(by.id('signIn_email')),
    passwordInput: () => element(by.id('signIn_password')),

    // buttons
    loginButton: () => element(by.text('Login')),
    loginWithFacebookButton: () => element(by.id('signIn_loginWithFacebook')),
    loginWithGoogleButton: () => element(by.id('signIn_loginWithGoogle')),
  },
  dashboard: {
    header: () => element(by.text('Dashboard')),
  },
};
