export const getInitRoute = (
  isError: boolean,
  shouldDisplaySignIn: boolean | null
) => {
  if (isError) {
    return 'SignIn';
  }
  return shouldDisplaySignIn ? 'SignIn' : 'WelcomePage';
};
