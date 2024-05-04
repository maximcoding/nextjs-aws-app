import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import NoStatisticsPlaceholder from '../../../images/no-statistics-placeholder.svg';
import Select from '../../../shared/components/select/Select';
import StoresFilter from '../../../shared/components/selectFilter/SelectStores';
import Subheader from '../../../shared/components/subheader/Subheader';
import { useStatistics } from '../../../shared/context/StatisticsContext';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { RootStackNavigation } from '../../../types/navigation';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import useCampaignsStatistics from '../campaigns/useCampaignsStatistics.hook';
import Placeholder from '../Placeholder';
import useDashboard from '../useDashboard.hook';
import CustomersStatistics from './customerStatistics/CustomersStatistics';
import DashboardLoader from './DashboardLoader';
import SocialTraffic from './socialTraffic/SocialTraffic';
import StoreAudience from './storeAudience/StoreAudience';
import useStoreStatistics from './useStoreStatistics.hook';

const Dashboard = () => {
  const { translate } = useTranslation();
  const tabHeight = useBottomTabBarHeight();
  const { campaigns, selectedStoreId, selectedStore } = useUserProfile();
  const { navigate } = useNavigation<RootStackNavigation>();
  const { isLoading } = useDashboard();
  const { campaignsWithStatistics } = useCampaignsStatistics();

  const { statisticsFilter, setStatisticsFilter, filterOptions } =
    useStatistics();

  const { storeStatistics } = useStoreStatistics({
    filter: statisticsFilter,
    storeId: selectedStoreId,
  });

  const returningCustomers = storeStatistics?.returningCustomers;
  const newCustomers = storeStatistics?.newCustomers;

  const openCreateCampaign = useCallback(
    () => navigate('CreateCampaign'),
    [navigate]
  );

  if (isLoading) {
    return <DashboardLoader />;
  }

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('dashboard_subheaderTitle')}
        description={translate('dashboard_subheaderDescription')}
        textPosition="left"
      >
        <StoresFilter />
      </Subheader>
      {!campaignsWithStatistics.length || !storeStatistics ? (
        <Placeholder
          title={translate('dashboardPlaceholder_noStatisticsTitle')}
          description={translate(
            !campaigns.length
              ? 'dashboardPlaceholder_noStatisticsDescription'
              : 'dashboardPlaceholder_workingOnStatisticsDescription'
          )}
          buttonText={translate('dashboardPlaceholder_buttonText')}
          onPress={openCreateCampaign}
          image={<NoStatisticsPlaceholder />}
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

            <SocialTraffic
              style={styles.statisticSection}
              reactions={storeStatistics.reactions}
              reactionsChange={storeStatistics.reactionsChange}
              reactionsTotal={storeStatistics.reactionsTotal}
              reaches={storeStatistics.reaches}
              reachChange={storeStatistics.reachChange}
              reachesTotal={storeStatistics.reachesTotal}
              adViews={storeStatistics.adViews}
              adViewsChange={storeStatistics.adViewsChange}
              adViewsTotal={storeStatistics.adViewsTotal}
              from={storeStatistics.from}
              to={storeStatistics.to}
            />

            <StoreAudience
              style={styles.statisticSection}
              platforms={storeStatistics.platforms}
              genders={storeStatistics.genders}
              age={storeStatistics.age}
            />

            {returningCustomers && (
              <CustomersStatistics
                style={styles.statisticSection}
                header={translate('dashboard_returningCustomersHeader')}
                revenues={returningCustomers.revenues}
                revenueChange={returningCustomers.revenueChange}
                revenuesTotal={returningCustomers.revenuesTotal}
                conversions={returningCustomers.conversions}
                conversionsChange={returningCustomers.conversionsChange}
                conversionsTotal={returningCustomers.conversionsTotal}
                adViews={returningCustomers.adViews}
                adViewsChange={returningCustomers.adViewsChange}
                adViewsTotal={returningCustomers.adViewsTotal}
                customerBase={returningCustomers.customerBase}
                customerBaseChange={returningCustomers.customerBaseChange}
                customerBaseTotal={returningCustomers.customerBaseTotal}
                from={storeStatistics.from}
                to={storeStatistics.to}
                noIntegrationPlaceholder={selectedStore?.isManuallyConnected}
              />
            )}

            {newCustomers && (
              <CustomersStatistics
                style={styles.statisticSection}
                header={translate('dashboard_newCustomersHeader')}
                revenues={newCustomers.revenues}
                revenueChange={newCustomers.revenueChange}
                revenuesTotal={newCustomers.revenuesTotal}
                conversions={newCustomers.conversions}
                conversionsChange={newCustomers.conversionsChange}
                conversionsTotal={newCustomers.conversionsTotal}
                adViews={newCustomers.adViews}
                adViewsChange={newCustomers.adViewsChange}
                adViewsTotal={newCustomers.adViewsTotal}
                customerBase={newCustomers.customerBase}
                customerBaseChange={newCustomers.customerBaseChange}
                customerBaseTotal={newCustomers.customerBaseTotal}
                from={storeStatistics.from}
                to={storeStatistics.to}
                noIntegrationPlaceholder={selectedStore?.isManuallyConnected}
              />
            )}

            <View style={{ height: tabHeight }} />
          </ScrollView>
        </View>
      )}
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
    alignItems: 'center',
    paddingVertical: 20,
  },
  statisticSection: {
    marginBottom: 30,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default withSafeAreaView(Dashboard);
