import React, { useCallback, useMemo, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';

import Card from '../../../../shared/components/card/Card';
import SectionHeader from '../../../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import {
  appTextColor,
  dashboardChartHeaderBottomBorderColor,
  dashboardChartHeaderTextColor,
} from '../../../../styles/colors';
import { appHorizontalPadding } from '../../../../styles/constants';
import {
  convertCentsToDollars,
  convertStatistic,
} from '../../../../utils/convertStatistic';
import StatisticsLineChart from '../StatisticsLineChart';
import StatisticCard from './StatisticCard';

interface CustomersStatisticsProps {
  from: Date;
  to: Date;
  header: string;
  revenues: Array<number>;
  revenueChange: number;
  revenuesTotal: number;
  conversions: Array<number>;
  conversionsChange: number;
  conversionsTotal: number;
  adViews: Array<number>;
  adViewsChange: number;
  adViewsTotal: number;
  customerBase: Array<number>;
  customerBaseChange: number;
  customerBaseTotal: number;
  style?: StyleProp<ViewStyle>;
  noIntegrationPlaceholder?: boolean;
}

enum Statistic {
  Revenues = 'revenues',
  Conversions = 'conversions',
  AdViews = 'adViews',
  CustomerBase = 'customerBase',
}

const CustomersStatistics = ({
  from,
  to,
  header,
  revenues,
  revenueChange,
  revenuesTotal,
  conversions,
  conversionsChange,
  conversionsTotal,
  adViews,
  adViewsChange,
  adViewsTotal,
  customerBase,
  customerBaseChange,
  customerBaseTotal,
  style,
  noIntegrationPlaceholder,
}: CustomersStatisticsProps) => {
  const { translate } = useTranslation();
  const { width } = useWindowDimensions();

  const statisticCardWidth = useMemo(
    () => (width - 10 - 2 * appHorizontalPadding) / 2,
    [width]
  );

  const [selectedStatistic, setSelectedStatistic] = useState<Statistic>(
    Statistic.AdViews
  );

  const selectedStatisticLabel = useMemo(() => {
    switch (selectedStatistic) {
      case Statistic.Revenues:
        return translate('dashboard_revenue');
      case Statistic.Conversions:
        return translate('dashboard_conversions');
      case Statistic.AdViews:
        return translate('dashboard_adViews');
      case Statistic.CustomerBase:
        return translate('dashboard_customerBase');
    }
  }, [selectedStatistic, translate]);

  const selectedStatisticData = useMemo(() => {
    switch (selectedStatistic) {
      case Statistic.Revenues:
        return revenues;
      case Statistic.Conversions:
        return conversions;
      case Statistic.AdViews:
        return adViews;
      case Statistic.CustomerBase:
        return customerBase;
    }
  }, [selectedStatistic, revenues, conversions, adViews, customerBase]);

  const handleOnChangeStatistic = useCallback(
    (value: string | number) => setSelectedStatistic(value as Statistic),
    []
  );

  return (
    <View style={[styles.main, style]}>
      <SectionHeader
        style={styles.sectionHeader}
        title={header}
        tooltipMessage="Test"
      />
      <>
        {!noIntegrationPlaceholder && (
          <View style={styles.cardsContainer}>
            <StatisticCard
              style={{ width: statisticCardWidth }}
              label={translate('dashboard_revenue')}
              statisticValue={`$${convertStatistic(
                convertCentsToDollars(revenuesTotal)
              )}`}
              value={Statistic.Revenues}
              change={revenueChange}
              onSelect={handleOnChangeStatistic}
              isSelected={selectedStatistic === Statistic.Revenues}
            />
            <StatisticCard
              style={{ width: statisticCardWidth }}
              label={translate('dashboard_conversions')}
              statisticValue={`${convertStatistic(conversionsTotal)}`}
              value={Statistic.Conversions}
              change={conversionsChange}
              onSelect={handleOnChangeStatistic}
              isSelected={selectedStatistic === Statistic.Conversions}
            />
          </View>
        )}
        <View style={styles.cardsContainer}>
          <StatisticCard
            style={{ width: statisticCardWidth }}
            label={translate('dashboard_adViews')}
            statisticValue={`${convertStatistic(adViewsTotal)}`}
            value={Statistic.AdViews}
            change={adViewsChange}
            onSelect={handleOnChangeStatistic}
            isSelected={selectedStatistic === Statistic.AdViews}
          />
          <StatisticCard
            style={{ width: statisticCardWidth }}
            label={translate('dashboard_customerBase')}
            statisticValue={`${convertStatistic(customerBaseTotal)}`}
            value={Statistic.CustomerBase}
            change={customerBaseChange}
            onSelect={handleOnChangeStatistic}
            isSelected={selectedStatistic === Statistic.CustomerBase}
          />
        </View>
        <Card style={styles.chartCard}>
          <SectionHeader
            style={styles.chartHeader}
            titleStyle={styles.chartHeaderTitle}
            title={selectedStatisticLabel}
          />

          <StatisticsLineChart
            data={selectedStatisticData}
            from={from}
            to={to}
          />
        </Card>
      </>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    marginHorizontal: appHorizontalPadding,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  cardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  chartHeader: {
    borderBottomColor: dashboardChartHeaderBottomBorderColor,
    marginBottom: 25,
  },
  chartHeaderTitle: {
    fontSize: 12,
    color: dashboardChartHeaderTextColor,
  },
  chartCard: {
    marginTop: 10,
    paddingTop: 14,
    paddingHorizontal: 24,
    paddingBottom: 15,
    borderRadius: 15,
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowRadius: 20,
  },
  placeholderCard: {
    padding: 40,
    alignItems: 'center',
  },
  placeholderTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
    color: appTextColor,
    textAlign: 'center',
    paddingTop: 36,
  },
  placeholderDescription: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: appTextColor,
    textAlign: 'center',
    paddingTop: 12,
  },
});

export default CustomersStatistics;
