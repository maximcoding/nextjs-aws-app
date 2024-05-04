import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import NoCampaignsPlaceholder from '../../../images/no-campaigns-placeholder.svg';
import Button from '../../../shared/components/button/Button';
import Select from '../../../shared/components/select/Select';
import StoresFilter from '../../../shared/components/selectFilter/SelectStores';
import Subheader from '../../../shared/components/subheader/Subheader';
import { useStatistics } from '../../../shared/context/StatisticsContext';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import useApi from '../../../shared/hooks/useApi.hook';
import useAsyncStorage from '../../../shared/hooks/useAsyncStorage.hook';
import { appHorizontalPadding } from '../../../styles/constants';
import { Wizard, WIZARD_ASYNC_KEY } from '../../../types/asyncStorage';
import { RootStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import Placeholder from '../Placeholder';
import useDashboard from '../useDashboard.hook';
import CampaignLoader from './CampaignLoader';
import CampaignSection from './CampaignSection';
import EditCampaignDrawer from './EditCampaignDrawer';
import useCampaignsStatistics from './useCampaignsStatistics.hook';

const Campaigns = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const { navigate } = useNavigation<RootStackNavigation>();
  const { translate } = useTranslation();
  const { isLoading: isApiLoading } = useApi();
  const { selectedStore } = useUserProfile();
  const { isLoading } = useDashboard();

  const { statisticsFilter, setStatisticsFilter, filterOptions } =
    useStatistics();
  const { campaignsWithStatistics, isProcessing } = useCampaignsStatistics();

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [drawerSelectedCampaignId, setDrawerSelectedCampaignId] = useState<
    string | null
  >(null);

  const {
    value: wizardStatus,
    setItem,
    isLoading: isAsyncStorageFetching,
    isError,
  } = useAsyncStorage<Wizard>(WIZARD_ASYNC_KEY);

  const activeCampaigns = useMemo(
    () =>
      campaignsWithStatistics.filter(
        (campaign) => campaign.status === 'active'
      ),
    [campaignsWithStatistics]
  );
  const pausedCampaigns = useMemo(
    () =>
      campaignsWithStatistics.filter(
        (campaign) => campaign.status === 'paused'
      ),
    [campaignsWithStatistics]
  );
  const processingCampaigns = useMemo(
    () =>
      campaignsWithStatistics.filter(
        (campaign) => campaign.status === 'processing'
      ),
    [campaignsWithStatistics]
  );

  useEffect(() => {
    if (
      isAsyncStorageFetching ||
      Object.values(wizardStatus ?? {}).length === 3
    ) {
      return;
    }
    if (campaignsWithStatistics.length !== 0) {
      setItem({ socialContent: true, socialPage: true, connectStore: true });
    }
    if (isError) {
      setItem({ socialContent: true, socialPage: true, connectStore: true });
      return;
    }
  }, [
    campaignsWithStatistics.length,
    setItem,
    wizardStatus,
    isAsyncStorageFetching,
    isError,
  ]);

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('Campaigns');
    };

    prepare();
  }, []);

  const handleOnPress = useCallback(
    () => navigate('CreateCampaign'),
    [navigate]
  );

  const openDrawer = useCallback((campaignId: string) => {
    setIsDrawerOpen(true);
    setDrawerSelectedCampaignId(campaignId);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    setDrawerSelectedCampaignId(null);
  }, []);

  if (isLoading || isProcessing) {
    return <CampaignLoader />;
  }

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('dashboardCampaigns_subheaderTitle')}
        description={translate('dashboardCampaigns_subheaderDescription')}
        textPosition="left"
      >
        <StoresFilter />
      </Subheader>

      {!campaignsWithStatistics.length ? (
        <Placeholder
          title={translate('dashboardPlaceholder_noCampaignsTitle')}
          description={translate('dashboardPlaceholder_noCampaignsDescription')}
          buttonText={translate('dashboardPlaceholder_buttonText')}
          onPress={handleOnPress}
          image={<NoCampaignsPlaceholder />}
        />
      ) : (
        <View style={styles.container}>
          <ScrollView>
            <View style={styles.filtersContainer}>
              <Select
                options={filterOptions}
                onChange={setStatisticsFilter}
                value={statisticsFilter}
              />
            </View>

            <CampaignSection
              style={styles.section}
              campaigns={processingCampaigns}
              title={translate('dashboardCampaigns_processingHeader')}
              onEditPress={openDrawer}
              isLoading={isApiLoading.getCampaigns}
              hideRevenue={selectedStore?.isManuallyConnected}
            />

            <CampaignSection
              style={styles.section}
              campaigns={activeCampaigns}
              title={translate('dashboardCampaigns_runningHeader')}
              onEditPress={openDrawer}
              isLoading={isApiLoading.getCampaigns}
              hideRevenue={selectedStore?.isManuallyConnected}
            />

            <CampaignSection
              style={styles.section}
              campaigns={pausedCampaigns}
              title={translate('dashboardCampaigns_pausedHeader')}
              onEditPress={openDrawer}
              isLoading={isApiLoading.getCampaigns}
              hideRevenue={selectedStore?.isManuallyConnected}
            />

            <View style={{ height: tabBarHeight + 10 }} />
          </ScrollView>

          <Button
            style={{
              bottom: tabBarHeight,
            }}
            disabled={!selectedStore}
            onPress={handleOnPress}
            title={translate('dashboardCampaigns_createButton')}
            floating
          />
        </View>
      )}

      <EditCampaignDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        campaignId={drawerSelectedCampaignId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  filtersContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  section: {
    marginBottom: 40,
    marginHorizontal: appHorizontalPadding,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default withSafeAreaView(Campaigns);
