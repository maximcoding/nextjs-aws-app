import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import Subheader from '../../shared/components/subheader/Subheader';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import useApi from '../../shared/hooks/useApi.hook';
import {
  editCampaignSwitchAndroidThumbColor,
  editCampaignSwitchBackgroundColor,
  editCampaignSwitchTrackColor,
  errorTextColor,
} from '../../styles/colors';
import { appHorizontalPadding } from '../../styles/constants';
import withSafeAreaView from '../../utils/withSafeAreaView';
import CampaignContent from './campaignContent/CampaignContent';
import EditCampaignBudget from './editCampaignBudget/EditCampaignBudget';
import { useEditCampaign } from './EditCampaignContext';

const EditCampaign = () => {
  const { translate } = useTranslation();

  const { campaigns, updateCampaign, selectedGroup } = useUserProfile();
  const { pauseCampaign, isLoading: isApiLoading, error: apiError } = useApi();
  const { campaignId } = useEditCampaign();

  const selectedCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === campaignId),
    [campaigns, campaignId]
  );

  const handlePauseCampaign = useCallback(async () => {
    if (!selectedCampaign) {
      return;
    }

    const pausedCampaignId = await pauseCampaign(selectedCampaign.id);

    if (!pausedCampaignId) {
      return;
    }

    updateCampaign(pausedCampaignId, { status: 'paused' });
  }, [pauseCampaign, selectedCampaign, updateCampaign]);

  if (!selectedCampaign) {
    return null;
  }

  return (
    <ScrollView style={styles.main}>
      <Subheader
        style={styles.subheader}
        title={translate('store')}
        description={translate('dashboardCampaigns_editCampaignName', {
          name: selectedCampaign.name,
        })}
      />

      <View style={styles.container}>
        <View style={styles.switchContainer}>
          <Text>{translate('dashboardCampaigns_editCampaignStatus')}</Text>
          {isApiLoading.pauseCampaign ? (
            <ActivityIndicator size="small" />
          ) : (
            <Switch
              value={selectedCampaign.status === 'active'}
              disabled={selectedCampaign.status !== 'active'}
              onValueChange={handlePauseCampaign}
              trackColor={{ true: editCampaignSwitchTrackColor }}
              thumbColor={
                Platform.OS === 'android'
                  ? editCampaignSwitchAndroidThumbColor
                  : undefined
              }
            />
          )}
        </View>
        {!selectedGroup?.partiallyIntegrated && <CampaignContent />}
        <EditCampaignBudget />

        {apiError.pauseCampaign && (
          <Text style={styles.error}>{translate(apiError.pauseCampaign)}</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  subheader: {
    height: 80,
    paddingTop: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 20,
  },
  switchContainer: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: editCampaignSwitchBackgroundColor,
  },
  error: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: errorTextColor,
    paddingLeft: 10,
    marginTop: 10,
  },
});

export default withSafeAreaView(EditCampaign);
