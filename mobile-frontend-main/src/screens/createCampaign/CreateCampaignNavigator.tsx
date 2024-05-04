import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import CloseIcon from '../../images/close-icon.svg';
import HeaderBackButton from '../../shared/components/headerBackButton/HeaderBackButton';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  dashboardCloseIconAndroidFillColor,
  dashboardCloseIconIOSFillColor,
} from '../../styles/colors';
import {
  CompositedStackNavigation,
  CreateCampaignStack,
} from '../../types/navigation';
import CampaignAudience from './campaignAudience';
import CampaignContent from './campaignContent/CampaignContent';
import { CreateCampaignProvider } from './CreateCampaignContext';
import SelectStore from './selectStore/SelectStore';
import SocialPage from './socialPage';
import SocialPagePicker from './socialPagePicker';
import SquareStoreLocationPicker from './squareStoreLocationPicker';
import StoreManualConnection from './storeManualConnection';
import CreateCampaignStorePOS from './storePOS/StorePOS';
import StorePushEventConnection from './storePushEventConnection';

const { Navigator, Screen } = createNativeStackNavigator<CreateCampaignStack>();

const isAndroid = Platform.OS === 'android';

const CreateCampaignNavigator = () => {
  const { translate } = useTranslation();
  const { goBack, navigate } = useNavigation<CompositedStackNavigation>();

  const SocialPageHeaderButton = useCallback(
    () => <HeaderBackButton onPress={goBack} />,
    [goBack]
  );

  const handleCloseCreateCampaign = useCallback(
    () => navigate('Dashboard'),
    [navigate]
  );

  const CampaignAudienceHeaderButton = useCallback(
    () => (
      <Pressable
        style={isAndroid ? styles.closeIconAndroid : styles.closeIconIOS}
        onPress={handleCloseCreateCampaign}
      >
        <CloseIcon
          fill={
            isAndroid
              ? dashboardCloseIconAndroidFillColor
              : dashboardCloseIconIOSFillColor
          }
          width={16}
          height={16}
        />
      </Pressable>
    ),
    [handleCloseCreateCampaign]
  );

  return (
    <CreateCampaignProvider>
      <Navigator
        initialRouteName="SocialPage"
        screenOptions={{
          title: translate('navigation_createCampaign'),
          headerBackTitleVisible: false,
          gestureEnabled: true,
        }}
      >
        <Screen
          name="SocialPage"
          component={SocialPage}
          options={{
            headerLeft: SocialPageHeaderButton,
          }}
        />
        <Screen name="PageContent" component={CampaignContent} />
        <Screen name="StorePOS" component={CreateCampaignStorePOS} />
        <Screen
          name="StoreManualConnection"
          component={StoreManualConnection}
        />
        <Screen
          name="SquareStoreLocation"
          component={SquareStoreLocationPicker}
          options={{ gestureEnabled: false, headerBackVisible: false }}
        />
        <Screen name="ChooseSocialPage" component={SocialPagePicker} />
        <Screen
          name="CampaignAudience"
          component={CampaignAudience}
          options={{
            gestureEnabled: false,
            headerBackVisible: false,
            headerLeft: CampaignAudienceHeaderButton,
          }}
        />
        <Screen
          name="StorePushEventConnection"
          component={StorePushEventConnection}
        />
        <Screen name="SelectStore" component={SelectStore} />
      </Navigator>
    </CreateCampaignProvider>
  );
};

const styles = StyleSheet.create({
  closeIconIOS: {
    marginLeft: -8,
  },
  closeIconAndroid: {
    marginLeft: 0,
    marginRight: 30,
  },
});

export default CreateCampaignNavigator;
