import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';

import useAuthenticator from '../../../shared/hooks/useAuthenticator.hook';
import { ResetPasswordStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import VerifyOTP from '../../verifyOTP/VerifyOTP';
import { useResetPassword } from '../ResetPasswordContext';

const VerifyResetPasswordCode = () => {
  const resetPassword = useResetPassword();
  const { forgotPassword } = useAuthenticator();
  const { navigate } = useNavigation<ResetPasswordStackNavigation>();

  const onVerify = useCallback(
    async (code: string) => {
      resetPassword.setOTP(code);
      navigate('ResetPasswordChangePassword');
    },
    [resetPassword, navigate]
  );

  // TODO: Handle errors when required params are missing - in general
  if (!resetPassword.email) {
    throw new Error('Missing email address');
  }

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('ResetPasswordVerify');
    };

    prepare();
  }, []);

  return (
    <VerifyOTP
      email={resetPassword.email}
      code={resetPassword.otp}
      onResendCode={forgotPassword}
      onVerify={onVerify}
      onChangeEmail={() => navigate('ResetPasswordSendCode')}
      verifyButtonText="verifyResetPasswordCode_verifyButton"
      errorMessage={resetPassword.errorMessage}
      codeExpirationTime="1h"
      testID="resetPassword_code"
    />
  );
};

export default withSafeAreaView(VerifyResetPasswordCode);
