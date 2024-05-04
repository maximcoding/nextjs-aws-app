import _isNumber from 'lodash/isNumber';
import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import EditDots from '../../../images/edit-dots-icon.svg';
import Card from '../../../shared/components/card/Card';
import { useTranslation } from '../../../shared/context/TranslationContext';
import {
  dashboardCampaignsCardHeaderTextColor,
  dashboardCampaignsCardRevenueTextColor,
  dashboardCampaignsCardStatisticLabelTextColor,
  dashboardCampaignsCardStatisticValueTextColor,
} from '../../../styles/colors';
import {
  convertCentsToDollars,
  convertStatistic,
} from '../../../utils/convertStatistic';

interface CampaignCardProps {
  header: string;
  id: string;
  ads?: number;
  audience?: number;
  spent?: number;
  revenue?: number;
  style?: StyleProp<ViewStyle>;
  onEditPress: (id: string) => void;
  hideRevenue?: boolean;
}

const CampaignCard = ({
  header,
  id,
  ads,
  audience,
  spent,
  revenue,
  style,
  onEditPress,
  hideRevenue,
}: CampaignCardProps) => {
  const { translate } = useTranslation();

  const roas = useMemo(() => {
    if (
      !_isNumber(spent) ||
      !_isNumber(revenue) ||
      spent <= 0 ||
      revenue <= 0
    ) {
      return '-';
    }
    return `X${Math.round(revenue / spent)}`;
  }, [revenue, spent]);

  const handleOnEditPress = useCallback(
    () => onEditPress(id),
    [onEditPress, id]
  );

  return (
    <Card style={[styles.main, style]}>
      <View style={styles.editContainer}>
        <Text style={styles.header}>{header}</Text>

        <Pressable onPress={handleOnEditPress} hitSlop={10}>
          <EditDots />
        </Pressable>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statistic}>
          <Text style={styles.statisticLabel}>
            {translate('dashboardCampaigns_ads')}
          </Text>
          <Text style={styles.statisticValue}>
            {ads ? convertStatistic(ads) : '-'}
          </Text>
        </View>

        <View style={styles.statistic}>
          <Text style={styles.statisticLabel}>
            {translate('dashboardCampaigns_audience')}
          </Text>
          <Text style={styles.statisticValue}>
            {audience ? convertStatistic(audience) : '-'}
          </Text>
        </View>

        <View style={styles.statistic}>
          <Text style={styles.statisticLabel}>
            {translate('dashboardCampaigns_spent')}
          </Text>
          <Text style={styles.statisticValue}>
            {spent
              ? `$${convertCentsToDollars(spent).toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}`
              : '-'}
          </Text>
        </View>

        {!hideRevenue && (
          <>
            <View style={styles.statistic}>
              <Text style={styles.statisticLabel}>
                {translate('dashboardCampaigns_roas')}
              </Text>
              <Text style={styles.statisticValue}>{roas}</Text>
            </View>

            <View style={styles.statistic}>
              <Text style={styles.statisticLabel}>
                {translate('dashboardCampaigns_revenue')}
              </Text>
              <Text style={styles.revenue}>
                {revenue
                  ? `$${Math.floor(
                      convertCentsToDollars(revenue)
                    ).toLocaleString()}`
                  : '-'}
              </Text>
            </View>
          </>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  main: {
    height: 100,
    paddingHorizontal: 10,
    paddingTop: 15,
  },
  editContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  header: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: dashboardCampaignsCardHeaderTextColor,
    paddingBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  statistic: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  statisticLabel: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    color: dashboardCampaignsCardStatisticLabelTextColor,
  },
  statisticValue: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: dashboardCampaignsCardStatisticValueTextColor,
  },
  revenue: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: dashboardCampaignsCardRevenueTextColor,
  },
});

export default CampaignCard;
