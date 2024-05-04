const callbacks = {
  onSignIn: () => null,
  onSignOut: () => null,
};

export default ({
  onSignIn,
  onSignOut,
}: {
  onSignIn: () => null;
  onSignOut: () => null;
}) => {
  callbacks.onSignIn = onSignIn;
  callbacks.onSignOut = onSignOut;
};

export const triggers = {
  triggerSignIn: () => callbacks.onSignIn(),
  triggerSignOut: () => callbacks.onSignOut(),
};
