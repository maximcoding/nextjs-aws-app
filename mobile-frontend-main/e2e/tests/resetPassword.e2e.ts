import { expect } from 'detox';

const correctCredentials = {
  email: 'validEmail@valid.com',
  code: '123456',
  password: 'validPassword123',
};

// TODO: Move all getters to adapter after PR https://github.com/rulrr/mobile-frontend/pull/18 is merged
describe('Reset Password', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  afterEach(async () => {
    await device.reloadReactNative();
  });

  it('redirects to code verification page for email that does not exist in the system', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      'notExisingEmail@not.com'
    );
    await element(by.id('resetPassword_email')).tapReturnKey();
    await element(by.text('Send Code')).tap();

    await expect(element(by.text('Email has been sent'))).toBeVisible();
    await expect(element(by.text('to n*************l@n*t.com'))).toBeVisible();
  });

  it('blocks the verify code button when the code is not provided', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      correctCredentials.email
    );
    await element(by.id('resetPassword_email')).tapReturnKey();
    await element(by.text('Send Code')).tap();
    await element(by.text('Next Step')).tap();

    await expect(
      element(by.text('Please choose a new password for your account'))
    ).not.toBeVisible();
  });

  it('goes back to change the user mail', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      correctCredentials.email
    );
    await element(by.text('Send Code')).tap();
    await element(by.text('change your email')).tap();

    await expect(
      element(
        // eslint-disable-next-line quotes
        by.text("We'll send a reset code to the email address you provide")
      )
    ).toBeVisible();
    await expect(element(by.id('resetPassword_email'))).toHaveText(
      correctCredentials.email
    );
  });

  it('shows error message when password does not match required format', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      correctCredentials.email
    );
    await element(by.id('resetPassword_email')).tapReturnKey();
    await element(by.text('Send Code')).tap();
    await element(by.id('resetPassword_code')).typeText(
      correctCredentials.code
    );
    await element(by.id('resetPassword_code')).tapReturnKey();
    await element(by.text('Next Step')).tap();
    await element(by.id('resetPassword_password')).typeText('invalidFormat');
    await element(by.text('Set Password')).tap();

    await expect(
      element(
        by.text(
          'The provided password is incorrect, please put a new password and try again'
        )
      )
    ).toBeVisible();
  });

  it('redirects to code verification page if provided code was invalid', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      correctCredentials.email
    );
    await element(by.id('resetPassword_email')).tapReturnKey();
    await element(by.text('Send Code')).tap();
    await element(by.id('resetPassword_code')).typeText('000111');
    await element(by.id('resetPassword_code')).tapReturnKey();
    await element(by.text('Next Step')).tap();
    await element(by.id('resetPassword_password')).typeText(
      correctCredentials.password
    );
    await element(by.text('Set Password')).tap();

    await expect(element(by.text('Email has been sent'))).toBeVisible();
    await expect(element(by.id('resetPassword_code'))).toHaveText('000111');
    await expect(
      element(
        by.text(
          'The code is incorrect, please check code correctness or request a new code'
        )
      )
    ).toBeVisible();
  });

  it('redirects to the sign in page after successful change of password', async () => {
    await element(by.text('Click Here')).tap();
    await element(by.id('resetPassword_email')).typeText(
      correctCredentials.email
    );
    await element(by.id('resetPassword_email')).tapReturnKey();
    await element(by.text('Send Code')).tap();
    await element(by.id('resetPassword_code')).typeText(
      correctCredentials.code
    );
    await element(by.id('resetPassword_code')).tapReturnKey();
    await element(by.text('Next Step')).tap();
    await element(by.id('resetPassword_password')).typeText(
      correctCredentials.password
    );
    await element(by.text('Set Password')).tap();

    await expect(
      // eslint-disable-next-line quotes
      element(by.text("Physical Store's Advertising"))
    ).toBeVisible();
  });
});
