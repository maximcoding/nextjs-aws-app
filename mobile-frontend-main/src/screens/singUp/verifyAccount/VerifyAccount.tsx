import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';

import useAuthenticator from '../../../shared/hooks/useAuthenticator.hook';
import { CompositedStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import VerifyOTP from '../../verifyOTP/VerifyOTP';
import { useSignUp } from '../SignUpContext';

const VerifyAccount = () => {
  const { email } = useSignUp();
  const { navigate } = useNavigation<CompositedStackNavigation>();

  const onAutoSignInSuccess = useCallback(() => navigate('Terms'), [navigate]);

  const onAutoSignInError = useCallback(() => navigate('SignIn'), [navigate]);

  const {
    confirmSignUp,
    isLoading: isAuthLoading,
    error: authError,
    resendSignUpCode,
  } = useAuthenticator({
    onAutoSignInSuccess,
    onAutoSignInError,
  });

  if (!email) {
    throw new Error('Missing email address');
  }

  const onVerify = useCallback(
    async (code: string) => confirmSignUp(email, code),
    [confirmSignUp, email]
  );

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('VerifyAccount');
    };

    prepare();
  }, []);

  return (
    <VerifyOTP
      email={email}
      onResendCode={resendSignUpCode}
      onVerify={onVerify}
      codeExpirationTime="24h"
      isLoading={isAuthLoading.confirmSignUp}
      errorMessage={authError.confirmSignUp}
    />
  );
};

export default withSafeAreaView(VerifyAccount);
