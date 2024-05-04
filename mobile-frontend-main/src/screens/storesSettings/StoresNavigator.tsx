import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';

import HeaderBackButton from '../../shared/components/headerBackButton/HeaderBackButton';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  DashboardBottomTabStackNavigation,
  StoreSettingsStackNavigation,
  StoresSettingsStack,
} from '../../types/navigation';
import SelectStores from './SelectStore';
import CreateStoreSquareStoreLocationPicker from './SquareStoreLocationPicker';
import StoreCreated from './StoreCreated';
import CreateStoreManualConnection from './StoreManualConnection';
import CreateStorePOS from './StorePOS';
import CreateStorePushEventConnection from './StorePushEventConnection';
import StoresSettings from './StoresSettings';

const { Navigator, Screen } = createNativeStackNavigator<StoresSettingsStack>();

const StoresSettingsNavigator = () => {
  const { translate } = useTranslation();

  const { navigate: navigateDashboard } =
    useNavigation<DashboardBottomTabStackNavigation>();
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const StoresMainBackButton = useCallback(
    () => <HeaderBackButton onPress={() => navigateDashboard('Profile')} />,
    [navigateDashboard]
  );

  const StoreCreatedBackButton = useCallback(
    () => <HeaderBackButton onPress={() => navigate('StoresSettingsMain')} />,
    [navigate]
  );

  return (
    <Navigator
      initialRouteName="StoresSettingsMain"
      screenOptions={{ title: translate('storesSettings_addStore') }}
    >
      <Screen
        name="StoresSettingsMain"
        component={StoresSettings}
        options={{
          title: translate('storesSettings_title'),
          headerLeft: StoresMainBackButton,
        }}
      />

      <Screen name="CreateStore" component={CreateStorePOS} />

      <Screen
        name="StoreManualConnection"
        component={CreateStoreManualConnection}
      />
      <Screen
        name="StoreCreated"
        component={StoreCreated}
        options={{
          headerLeft: StoreCreatedBackButton,
        }}
      />
      <Screen
        name="SquareStoreLocation"
        component={CreateStoreSquareStoreLocationPicker}
      />
      <Screen
        name="StorePushEventConnection"
        component={CreateStorePushEventConnection}
      />
      <Screen name="SelectStore" component={SelectStores} />
    </Navigator>
  );
};

export default StoresSettingsNavigator;
