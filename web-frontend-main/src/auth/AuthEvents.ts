import { HubCallback } from '@aws-amplify/core';
import { Hub } from 'aws-amplify';

interface AuthenticationEventsProps {
  onSignIn: (data: unknown) => void;
  onSignOut: (data: unknown) => void;
  onAutoSignInSuccess: (data: unknown) => void;
  onAutoSignInFailure: (data: unknown) => void;
}

export default ({
  onSignIn,
  onSignOut,
  onAutoSignInSuccess,
  onAutoSignInFailure,
}: AuthenticationEventsProps) => {
  const callback: HubCallback = ({ payload: { event, data } }) => {
    switch (event) {
      case 'signIn':
        onSignIn(data);
        break;
      case 'signOut':
        onSignOut(data);
        break;
      case 'autoSignIn':
        onAutoSignInSuccess(data);
        break;
      case 'signIn_failure':
      case 'autoSignIn_failure':
        onAutoSignInFailure(data);
        break;
      default:
        break;
    }
  };
  Hub.listen('auth', callback);

  return {
    clear: () => Hub.remove('auth', callback),
  };
};
