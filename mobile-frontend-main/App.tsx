import 'react-native-gesture-handler';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { NavigationContainer } from '@react-navigation/native';
import { StripeProvider } from '@stripe/stripe-react-native';
import { Amplify } from 'aws-amplify';
import { useFonts } from 'expo-font';
import { createURL } from 'expo-linking';
import * as Localization from 'expo-localization';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { I18n } from 'i18n-js';
import React, { useCallback, useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import { Settings } from 'react-native-fbsdk-next';

import AppNavigator from './AppNavigator';
import awsConfig from './src/aws-exports';
import { GroupProvider } from './src/shared/context/GroupContext';
import { StatisticsProvider } from './src/shared/context/StatisticsContext';
import { TranslationProvider } from './src/shared/context/TranslationContext';
import { UserProfileProvider } from './src/shared/context/UserProfileContext';
import useAsyncStorage from './src/shared/hooks/useAsyncStorage.hook';
import translations from './src/translations';
import { SIGN_IN_KEY } from './src/types/asyncStorage';
import { RootStack } from './src/types/navigation';
import analyticsProvider from './src/utils/analyticsProvider';
import authenticator from './src/utils/authenticator';
import envProvider from './src/utils/envProvider';
import { getInitRoute } from './src/utils/getInitRoute';

Amplify.configure(awsConfig);

const i18n = new I18n(translations);
i18n.locale = Localization.locale;
i18n.enableFallback = true;

Settings.initializeSDK();

const linking = {
  prefixes: [createURL('')],
};

function App() {
  const [areFontsLoaded] = useFonts({
    'Poppins-Black': require('./src/fonts/Poppins-Black.ttf'),
    'Poppins-BlackItalic': require('./src/fonts/Poppins-BlackItalic.ttf'),
    'Poppins-Bold': require('./src/fonts/Poppins-Bold.ttf'),
    'Poppins-BoldItalic': require('./src/fonts/Poppins-BoldItalic.ttf'),
    'Poppins-ExtraBold': require('./src/fonts/Poppins-ExtraBold.ttf'),
    'Poppins-ExtraBoldItalic': require('./src/fonts/Poppins-ExtraBoldItalic.ttf'),
    'Poppins-ExtraLight': require('./src/fonts/Poppins-ExtraLight.ttf'),
    'Poppins-ExtraLightItalic': require('./src/fonts/Poppins-ExtraLightItalic.ttf'),
    'Poppins-Italic': require('./src/fonts/Poppins-Italic.ttf'),
    'Poppins-Light': require('./src/fonts/Poppins-Light.ttf'),
    'Poppins-LightItalic': require('./src/fonts/Poppins-LightItalic.ttf'),
    'Poppins-Medium': require('./src/fonts/Poppins-Medium.ttf'),
    'Poppins-MediumItalic': require('./src/fonts/Poppins-MediumItalic.ttf'),
    'Poppins-Regular': require('./src/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('./src/fonts/Poppins-SemiBold.ttf'),
    'Poppins-SemiBoldItalic': require('./src/fonts/Poppins-SemiBoldItalic.ttf'),
    'Poppins-Thin': require('./src/fonts/Poppins-Thin.ttf'),
    'Poppins-ThinItalic': require('./src/fonts/Poppins-ThinItalic.ttf'),
    'Montserrat-Regular': require('./src/fonts/Montserrat-Regular.ttf'),
  });
  const [isAppReady, setIsAppReady] = useState<boolean>(false);
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStack>('Dashboard');
  const [isSplashScreenVisible, setIsSplashScreenVisible] =
    useState<boolean>(true);

  const { value: shouldDisplaySignIn, isError } =
    useAsyncStorage<boolean>(SIGN_IN_KEY);

  useEffect(() => {
    const isRTL =
      i18n.locale.indexOf('he') === 0 || i18n.locale.indexOf('ar') === 0;

    I18nManager.forceRTL(isRTL);
    I18nManager.allowRTL(isRTL);
  }, []);

  useEffect(() => {
    const prepare = async () => {
      await SplashScreen.preventAutoHideAsync();
    };

    prepare();
  }, []);

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.initAnalytics();
    };

    prepare();
  }, []);

  useEffect(() => {
    const verifyUserAuthenticated = async () => {
      const currentUser = await authenticator.currentAuthenticatedUser();

      if (currentUser === null) {
        const initRoute = getInitRoute(isError, shouldDisplaySignIn);
        await analyticsProvider.onSignOut();
        setInitialRoute(initRoute);
      }

      setIsAppReady(true);
    };

    verifyUserAuthenticated();
  }, [shouldDisplaySignIn, isError]);

  useEffect(() => {
    // show tracking permissions request after hiding the splashscreen
    const requestTrackingPermission = async () => {
      if (isSplashScreenVisible) {
        return;
      }

      const { status } = await requestTrackingPermissionsAsync();

      if (status === 'granted') {
        await Settings.setAdvertiserTrackingEnabled(true);
      }
    };

    requestTrackingPermission();
  }, [isSplashScreenVisible]);

  const handleOnReady = useCallback(async () => {
    if (isAppReady && areFontsLoaded) {
      await SplashScreen.hideAsync();
      setIsSplashScreenVisible(false);
    }
  }, [isAppReady, areFontsLoaded]);

  if (!isAppReady || !areFontsLoaded) {
    return null;
  }

  return (
    <BottomSheetModalProvider>
      <StripeProvider publishableKey={envProvider.stripePublishableKey}>
        <TranslationProvider i18n={i18n}>
          <UserProfileProvider>
            <StatisticsProvider>
              <GroupProvider>
                <NavigationContainer onReady={handleOnReady} linking={linking}>
                  <AppNavigator initialRoute={initialRoute} />
                  <StatusBar style="auto" />
                </NavigationContainer>
              </GroupProvider>
            </StatisticsProvider>
          </UserProfileProvider>
        </TranslationProvider>
      </StripeProvider>
    </BottomSheetModalProvider>
  );
}

export default App;
