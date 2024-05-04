import {
  getFocusedRouteNameFromRoute,
  useNavigation,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';

import AccountDetails from './src/screens/accountDetails/AccountDetails';
import CreateCampaignNavigator from './src/screens/createCampaign/CreateCampaignNavigator';
import CreateGroupNavigator from './src/screens/createGroup/CreateGroupNavigator';
import DashboardHeader from './src/screens/dashboard/DashboardHeader';
import DashboardNavigator from './src/screens/dashboard/DashboardNavigator';
import EditCampaignNavigator from './src/screens/editCampaign/EditCampaignNavigator';
import GroupDetails from './src/screens/groupDetails';
import ResetPasswordNavigator, {
  getScreenTitleIds as getResetPasswordScreenTitleIds,
} from './src/screens/resetPassword/ResetPasswordNavigator';
import SignIn from './src/screens/signIn/SignIn';
import SignUpNavigator, {
  getScreenTitleIds as getSignUpScreenTitleIds,
} from './src/screens/singUp/SignUpNavigator';
import SocialAssets from './src/screens/socialAssets';
import StoresSettingsNavigator from './src/screens/storesSettings/StoresNavigator';
import WelcomePage from './src/screens/welcomePage';
import HeaderBackButton from './src/shared/components/headerBackButton/HeaderBackButton';
import { SocialContentProvider } from './src/shared/context/SocialContentContext';
import { useTranslation } from './src/shared/context/TranslationContext';
import { RootStack, RootStackNavigation } from './src/types/navigation';

const { Navigator, Screen } = createNativeStackNavigator<RootStack>();

interface AppNavigatorProps {
  initialRoute: keyof RootStack;
}

const AppNavigator = ({ initialRoute }: AppNavigatorProps) => {
  const { translate } = useTranslation();
  const renderDashboardHeader = useCallback(() => <DashboardHeader />, []);
  const { goBack } = useNavigation<RootStackNavigation>();

  const DefaultBackButton = useCallback(
    () => <HeaderBackButton onPress={goBack} />,
    [goBack]
  );

  return (
    <SocialContentProvider>
      <Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          // this option stopped working after upgrade to Expo 48. Hence DefaultBackButton
          headerBackTitleVisible: false,
          gestureEnabled: false,
        }}
      >
        <Screen
          name="WelcomePage"
          component={WelcomePage}
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
          }}
        />
        <Screen
          name="SignIn"
          component={SignIn}
          options={{
            headerShown: false,
            animation: 'slide_from_bottom',
            animationDuration: 500,
            gestureEnabled: true,
          }}
        />
        <Screen
          name="Dashboard"
          component={DashboardNavigator}
          options={{ header: renderDashboardHeader }}
        />
        <Screen
          name="ResetPassword"
          component={ResetPasswordNavigator}
          options={({ route }) => ({
            headerLeft: DefaultBackButton,
            title: translate(
              getResetPasswordScreenTitleIds(
                getFocusedRouteNameFromRoute(route)
              )
            ),
          })}
        />
        <Screen
          name="SignUp"
          component={SignUpNavigator}
          options={({ route }) => ({
            headerLeft: DefaultBackButton,
            title: translate(
              getSignUpScreenTitleIds(getFocusedRouteNameFromRoute(route))
            ),
            animation: 'slide_from_bottom',
            animationDuration: 500,
          })}
        />
        <Screen
          name="CreateCampaign"
          component={CreateCampaignNavigator}
          options={{
            title: translate('navigation_createCampaign'),
            headerShown: false,
          }}
        />
        <Screen
          name="AccountDetails"
          component={AccountDetails}
          options={{
            title: translate('navigation_accountDetails'),
            gestureEnabled: true,
            headerLeft: DefaultBackButton,
          }}
        />
        <Screen
          name="EditCampaign"
          component={EditCampaignNavigator}
          options={{
            headerShown: false,
            title: translate('navigation_editCampaign'),
          }}
        />
        <Screen
          name="SocialAssets"
          component={SocialAssets}
          options={{
            title: translate('navigation_socialAssets'),
            gestureEnabled: true,
            headerLeft: DefaultBackButton,
          }}
        />
        <Screen
          name="StoresSettings"
          component={StoresSettingsNavigator}
          options={{
            headerShown: false,
          }}
        />
        <Screen
          name="CreateGroup"
          component={CreateGroupNavigator}
          options={{
            headerShown: false,
            title: translate('navigation_editCampaign'),
          }}
        />
        <Screen
          name="GroupDetails"
          component={GroupDetails}
          options={{
            title: translate('navigation_groupDetails'),
          }}
        />
      </Navigator>
    </SocialContentProvider>
  );
};

export default AppNavigator;
