import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import SectionHeader from '../../../shared/components/sectionHeader/SectionHeader';
import CampaignCard from './CampaignCard';
import { CampaignWithStatistics } from './useCampaignsStatistics.hook';

interface CampaignSectionProps {
  campaigns: Array<CampaignWithStatistics>;
  title: string;
  tooltip?: string;
  style?: StyleProp<ViewStyle>;
  onEditPress: (id: string) => void;
  isLoading?: boolean;
  hideRevenue?: boolean;
}

const CampaignSection = ({
  campaigns,
  title,
  tooltip = 'Test',
  style,
  onEditPress,
  isLoading,
  hideRevenue,
}: CampaignSectionProps) => {
  const renderCampaigns = useCallback(
    () =>
      campaigns.map((campaign) => (
        <CampaignCard
          key={campaign.id}
          style={styles.card}
          header={campaign.name}
          onEditPress={onEditPress}
          ads={campaign.statistics.adViews}
          audience={campaign.statistics.audience}
          revenue={campaign.statistics.revenue}
          spent={campaign.statistics.spent}
          id={campaign.id}
          hideRevenue={hideRevenue}
        />
      )),
    [campaigns, onEditPress, hideRevenue]
  );

  if (!campaigns.length) {
    return null;
  }

  return (
    <View style={[style]}>
      <SectionHeader
        style={styles.sectionHeader}
        title={title}
        tooltipMessage={tooltip}
      />

      {isLoading ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        renderCampaigns()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    marginBottom: 20,
  },
  card: {
    marginBottom: 10,
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowRadius: 10,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CampaignSection;
