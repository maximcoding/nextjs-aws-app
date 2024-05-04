import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';

import useCustomBackButtonHook from '../../shared/hooks/useCustomBackButton.hook';
import { SignUpProps, SignUpStack } from '../../types/navigation';
import CreateAccount from './createAccount';
import { SignUpProvider } from './SignUpContext';
import Terms from './terms';
import VerifyAccount from './verifyAccount';

const { Navigator, Screen } = createNativeStackNavigator<SignUpStack>();

export const getScreenTitleIds = (screenName: string | undefined) => {
  switch (screenName) {
    case 'CreateAccount':
      return 'navigation_signUp';
    case 'VerifyAccount':
      return 'navigation_verifyOTP';
    case 'Terms':
      return 'navigation_terms';
    default:
      return 'navigation_signUp';
  }
};

const SignUpNavigator = ({ route }: SignUpProps) => {
  useCustomBackButtonHook({ goHomeOnBack: true });

  const initialRouteName: keyof SignUpStack = useMemo(() => {
    if (route?.params?.redirectToVerify) {
      return 'VerifyAccount';
    }

    if (route?.params?.redirectToTerms) {
      return 'Terms';
    }

    return 'CreateAccount';
  }, [route.params]);

  return (
    <SignUpProvider initEmail={route?.params?.email}>
      <Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Screen name="CreateAccount" component={CreateAccount} />
        <Screen name="VerifyAccount" component={VerifyAccount} />
        <Screen name="Terms" component={Terms} />
      </Navigator>
    </SignUpProvider>
  );
};

export default SignUpNavigator;
