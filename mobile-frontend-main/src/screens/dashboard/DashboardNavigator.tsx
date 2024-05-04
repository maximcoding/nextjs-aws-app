import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React, { useCallback } from 'react';

import useCustomBackButton from '../../shared/hooks/useCustomBackButton.hook';
import {
  dashboardActiveTabIconColor,
  dashboardInactiveTabIconColor,
  dashboardTabBarBackgroundColor,
} from '../../styles/colors';
import { tabBarHeight } from '../../styles/constants';
import { DashboardBottomTabStack } from '../../types/navigation';
import Campaigns from './campaigns';
import Dashboard from './main';
import Newsletter from './newsletter';
import Profile from './profile';
import { CampaingsIcon, MainIcon, MenuIcon, NewsletterIcon } from './profile/';

const { Navigator, Screen } =
  createBottomTabNavigator<DashboardBottomTabStack>();

const DashboardNavigator = () => {
  useCustomBackButton({ exitOnBack: true });

  const getTabIcon = useCallback((screenName: string, color: string) => {
    switch (screenName) {
      case 'Main':
        return <MainIcon color={color} />;
      case 'Campaigns':
        return <CampaingsIcon color={color} />;
      case 'Newsletter':
        return <NewsletterIcon color={color} />;
      case 'Profile':
        return <MenuIcon color={color} />;
    }
  }, []);

  return (
    <Navigator
      screenOptions={({ route }) => ({
        tabBarShowLabel: false,
        headerShown: false,
        tabBarIcon: ({ color }) => getTabIcon(route.name, color),
        tabBarActiveTintColor: dashboardActiveTabIconColor,
        tabBarInactiveTintColor: dashboardInactiveTabIconColor,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: dashboardTabBarBackgroundColor,
          opacity: 0.95,
          height: tabBarHeight,
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
        },
      })}
    >
      <Screen name="Main" component={Dashboard} />
      <Screen name="Campaigns" component={Campaigns} />
      <Screen name="Newsletter" component={Newsletter} />
      <Screen name="Profile" component={Profile} />
    </Navigator>
  );
};

export default DashboardNavigator;
