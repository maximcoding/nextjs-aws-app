import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import useCustomBackButtonHook from '../../shared/hooks/useCustomBackButton.hook';
import { ResetPasswordStack } from '../../types/navigation';
import ChangeResetPassword from './changeResetPassword';
import { ResetPasswordProvider } from './ResetPasswordContext';
import SendResetPasswordCode from './sendResetPasswordCode';
import VerifyResetPasswordCode from './verifyResetPasswordCode';

const { Navigator, Screen } = createNativeStackNavigator<ResetPasswordStack>();

export const getScreenTitleIds = (screenName: string | undefined) => {
  switch (screenName) {
    case 'ResetPasswordSendCode':
      return 'navigation_sendResetPasswordCode';
    case 'ResetPasswordVerifyCode':
      return 'navigation_verifyOTP';
    case 'ResetPasswordChangePassword':
      return 'navigation_changeResetPassword';
    default:
      return 'navigation_sendResetPasswordCode';
  }
};

const ResetPasswordNavigator = () => {
  useCustomBackButtonHook({ goHomeOnBack: true });

  return (
    <ResetPasswordProvider>
      <Navigator
        initialRouteName="ResetPasswordSendCode"
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Screen
          name="ResetPasswordSendCode"
          component={SendResetPasswordCode}
        />
        <Screen
          name="ResetPasswordVerifyCode"
          component={VerifyResetPasswordCode}
        />
        <Screen
          name="ResetPasswordChangePassword"
          component={ChangeResetPassword}
        />
      </Navigator>
    </ResetPasswordProvider>
  );
};

export default ResetPasswordNavigator;
