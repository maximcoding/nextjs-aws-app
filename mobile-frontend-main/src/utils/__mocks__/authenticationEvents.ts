export const authenticationEventsMock: {
  clear: jest.Mock;
  _signInCallback: jest.Mock | jest.SpyInstance<void>;
  _signOutCallback: jest.Mock | jest.SpyInstance<void>;
} = {
  clear: jest.fn(),
  _signInCallback: jest.fn(),
  _signOutCallback: jest.fn(),
};

export default (callbacks: { onSignIn: () => void; onSignOut: () => void }) => {
  authenticationEventsMock._signInCallback = jest.spyOn(callbacks, 'onSignIn');
  authenticationEventsMock._signOutCallback = jest.spyOn(
    callbacks,
    'onSignOut'
  );
  return {
    clear: authenticationEventsMock.clear,
  };
};
