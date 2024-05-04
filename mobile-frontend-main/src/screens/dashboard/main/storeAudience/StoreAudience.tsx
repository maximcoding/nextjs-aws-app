import React, { useCallback, useMemo, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';

import Card from '../../../../shared/components/card/Card';
import PieChart from '../../../../shared/components/charts/pieChart/PieChart';
import SectionHeader from '../../../../shared/components/sectionHeader/SectionHeader';
import Select from '../../../../shared/components/select/Select';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import {
  dashboardChartHeaderBottomBorderColor,
  dashboardChartHeaderTextColor,
} from '../../../../styles/colors';
import { appHorizontalPadding } from '../../../../styles/constants';

interface StoreAudienceProps {
  platforms: Array<{ label: string; value: number }>;
  genders: Array<{ label: string; value: number }>;
  age: Array<{ label: string; value: number }>;
  style?: StyleProp<ViewStyle>;
}

enum DemographyChart {
  Platform = 'platform',
  Gender = 'gender',
  Age = 'age',
}

const StoreAudience = ({
  platforms,
  genders,
  age,
  style,
}: StoreAudienceProps) => {
  const { translate } = useTranslation();
  const { width } = useWindowDimensions();

  const chartWidth = useMemo(
    () => width - appHorizontalPadding * 2 - 48,
    [width]
  );

  const [selectedDemographyChart, setSelectedDemographyChart] =
    useState<DemographyChart>(DemographyChart.Platform);
  const demographyChartOptions = useMemo(
    () => [
      {
        value: DemographyChart.Platform,
        label: translate('dashboard_platform'),
      },
      { value: DemographyChart.Gender, label: translate('dashboard_gender') },
      { value: DemographyChart.Age, label: translate('dashboard_age') },
    ],
    [translate]
  );
  const handleChangeDemographyChart = useCallback(
    (value: string) => setSelectedDemographyChart(value as DemographyChart),
    []
  );
  const selectedDemographyChartData = useMemo(() => {
    switch (selectedDemographyChart) {
      case DemographyChart.Platform:
        return platforms;
      case DemographyChart.Gender:
        return genders;
      case DemographyChart.Age:
        return age;
    }
  }, [platforms, genders, age, selectedDemographyChart]);

  return (
    <View style={[styles.main, style]}>
      <SectionHeader
        style={styles.sectionHeader}
        title={translate('dashboard_storeAudienceHeader')}
        tooltipMessage="Test"
      />
      <Card style={styles.chartCard}>
        <SectionHeader
          style={styles.chartHeader}
          titleStyle={styles.chartHeaderTitle}
          title={translate('dashboard_demography')}
          right={
            <Select
              options={demographyChartOptions}
              onChange={handleChangeDemographyChart}
              value={selectedDemographyChart}
            />
          }
        />

        <PieChart
          width={chartWidth}
          height={174}
          data={selectedDemographyChartData}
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
  chartCard: {
    paddingTop: 14,
    paddingHorizontal: 24,
    paddingBottom: 15,
    marginBottom: 20,
    borderRadius: 15,
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowRadius: 20,
  },
  chartHeader: {
    borderBottomColor: dashboardChartHeaderBottomBorderColor,
    marginBottom: 25,
  },
  chartHeaderTitle: {
    fontSize: 12,
    color: dashboardChartHeaderTextColor,
  },
});

export default StoreAudience;
