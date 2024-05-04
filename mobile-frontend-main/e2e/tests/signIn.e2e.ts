import { expect } from 'detox';

import screen from '../screenAdapter';

const correctCredentials = {
  email: 'validEmail@valid.com',
  password: 'validPassword',
};

describe('Sign In', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  afterEach(async () => {
    await device.reloadReactNative();
  });

  it('lands on login page', async () => {
    await expect(screen.signIn.header()).toBeVisible();
  });

  it('redirects to Dashboard, when login process succeeds', async () => {
    await screen.signIn.emailInput().typeText(correctCredentials.email);
    await screen.signIn.passwordInput().typeText(correctCredentials.password);
    await screen.signIn.loginButton().tap();
    await expect(screen.dashboard.header()).toBeVisible();
  });

  it('redirects to Dashboard, when login with Facebook process succeeds', async () => {
    await screen.signIn.loginWithFacebookButton().tap();
    await expect(screen.dashboard.header()).toBeVisible();
  });

  it('redirects to Dashboard, when login with Google process succeeds', async () => {
    await screen.signIn.loginWithFacebookButton().tap();
    await expect(screen.dashboard.header()).toBeVisible();
  });

  it('displays error message, when login process fails', async () => {
    await screen.signIn.emailInput().typeText(correctCredentials.email);
    await screen.signIn.passwordInput().typeText('incorrectPassword');
    await screen.signIn.loginButton().tap();
    await expect(screen.signIn.loginErrorText()).toBeVisible();
  });
});
