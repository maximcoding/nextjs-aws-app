import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';

import HeaderBackButton from '../../shared/components/headerBackButton/HeaderBackButton';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  EditCampaignProps,
  EditCampaignStack,
  RootStackNavigation,
} from '../../types/navigation';
import EditCampaign from './EditCampaign';
import EditCampaignContent from './editCampaignContent/EditCampaignContent';
import EditCampaignProvider from './EditCampaignContext';

const { Navigator, Screen } = createNativeStackNavigator<EditCampaignStack>();

const EditCampaignNavigator = ({ route }: EditCampaignProps) => {
  const { goBack } = useNavigation<RootStackNavigation>();
  const { translate } = useTranslation();

  const SocialPageHeaderButton = useCallback(
    () => <HeaderBackButton onPress={goBack} />,
    [goBack]
  );

  return (
    <EditCampaignProvider campaignId={route.params.campaignId}>
      <Navigator initialRouteName="EditCampaignMain">
        <Screen
          name="EditCampaignMain"
          component={EditCampaign}
          options={{
            headerLeft: SocialPageHeaderButton,
            title: translate('navigation_editCampaign'),
          }}
        />
        <Screen
          name="EditCampaignContent"
          component={EditCampaignContent}
          options={{
            title: translate('navigation_editCampaign'),
          }}
        />
      </Navigator>
    </EditCampaignProvider>
  );
};

export default EditCampaignNavigator;
