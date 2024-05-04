import React, { useCallback, useMemo, useState } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import Card from '../../../../shared/components/card/Card';
import SectionHeader from '../../../../shared/components/sectionHeader/SectionHeader';
import Select from '../../../../shared/components/select/Select';
import StatisticBadge from '../../../../shared/components/statisticBadge/StatisticBadge';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import {
  dashboardChartHeaderBottomBorderColor,
  dashboardChartHeaderTextColor,
  dashboardStatisticLabelTextColor,
  dashboardStatisticValueTextColor,
} from '../../../../styles/colors';
import { appHorizontalPadding } from '../../../../styles/constants';
import { convertStatistic } from '../../../../utils/convertStatistic';
import StatisticsLineChart from '../StatisticsLineChart';

interface SocialTrafficProps {
  style?: StyleProp<ViewStyle>;
  reactions: number[];
  reactionsChange: number;
  reactionsTotal: number;
  reaches: number[];
  reachChange: number;
  reachesTotal: number;
  adViews: number[];
  adViewsChange: number;
  adViewsTotal: number;
  from: Date;
  to: Date;
}

enum PerformanceChart {
  Reactions = 'reactions',
  Reaches = 'reaches',
  AdViews = 'adViews',
}

const SocialTraffic = ({
  style,
  reactions,
  reactionsTotal,
  reactionsChange,
  reaches,
  reachesTotal,
  reachChange,
  adViews,
  adViewsTotal,
  adViewsChange,
  from,
  to,
}: SocialTrafficProps) => {
  const { translate } = useTranslation();

  const [selectedPerformanceChart, setSelectedPerformanceChart] =
    useState<PerformanceChart>(PerformanceChart.Reactions);
  const performanceChartOptions = useMemo(
    () => [
      {
        value: PerformanceChart.Reactions,
        label: translate('dashboard_reactions'),
      },
      {
        value: PerformanceChart.Reaches,
        label: translate('dashboard_reach'),
      },
      {
        value: PerformanceChart.AdViews,
        label: translate('dashboard_adViews'),
      },
    ],
    [translate]
  );
  const handleChangePerformanceChart = useCallback(
    (value: string) => setSelectedPerformanceChart(value as PerformanceChart),
    []
  );
  const selectedPerformanceChartData = useMemo(() => {
    switch (selectedPerformanceChart) {
      case PerformanceChart.Reactions:
        return reactions;
      case PerformanceChart.Reaches:
        return reaches;
      case PerformanceChart.AdViews:
        return adViews;
    }
  }, [reactions, reaches, adViews, selectedPerformanceChart]);

  return (
    <View style={[styles.main, style]}>
      <SectionHeader
        style={styles.sectionHeader}
        title={translate('dashboard_socialTrafficHeader')}
        tooltipMessage="Test"
      />

      <Card style={[styles.overallStatisticsCard, styles.cardShadow]}>
        <View style={styles.overallStatistic}>
          <Text style={styles.overallStatisticLabel}>
            {translate('dashboard_reactions')}
          </Text>
          <Text style={styles.overallStatisticValue}>
            {convertStatistic(reactionsTotal)}
          </Text>
          <StatisticBadge
            style={styles.statisticBadge}
            value={reactionsChange}
          />
        </View>

        <View style={styles.overallStatistic}>
          <Text style={styles.overallStatisticLabel}>
            {translate('dashboard_reach')}
          </Text>
          <Text style={styles.overallStatisticValue}>
            {convertStatistic(reachesTotal)}
          </Text>
          <StatisticBadge style={styles.statisticBadge} value={reachChange} />
        </View>

        <View style={styles.overallStatistic}>
          <Text style={styles.overallStatisticLabel}>
            {translate('dashboard_adViews')}
          </Text>
          <Text style={styles.overallStatisticValue}>
            {convertStatistic(adViewsTotal)}
          </Text>
          <StatisticBadge style={styles.statisticBadge} value={adViewsChange} />
        </View>
      </Card>

      <Card style={[styles.chartCard, styles.cardShadow]}>
        <SectionHeader
          title={translate('dashboard_performance')}
          style={styles.chartHeader}
          titleStyle={styles.chartHeaderTitle}
          right={
            <Select
              options={performanceChartOptions}
              onChange={handleChangePerformanceChart}
              value={selectedPerformanceChart}
            />
          }
        />

        <StatisticsLineChart
          from={from}
          to={to}
          data={selectedPerformanceChartData}
        />
      </Card>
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
  overallStatisticsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 35,
    paddingVertical: 20,
    marginBottom: 20,
  },
  overallStatistic: {
    alignItems: 'center',
  },
  overallStatisticLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: dashboardStatisticLabelTextColor,
  },
  overallStatisticValue: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: dashboardStatisticValueTextColor,
    marginBottom: 14,
  },
  statisticBadge: {
    width: 50,
    height: 20,
  },
  chartCard: {
    paddingTop: 14,
    paddingHorizontal: 24,
    paddingBottom: 15,
    marginBottom: 20,
    borderRadius: 15,
  },
  chartHeader: {
    borderBottomColor: dashboardChartHeaderBottomBorderColor,
    marginBottom: 25,
  },
  chartHeaderTitle: {
    fontSize: 12,
    color: dashboardChartHeaderTextColor,
  },
  cardShadow: {
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowRadius: 20,
  },
});

export default SocialTraffic;
