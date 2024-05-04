import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import SelectableCard from '../../../../shared/components/selectableCard/SelectableCard';
import StatisticBadge from '../../../../shared/components/statisticBadge/StatisticBadge';
import {
  dashboardCustomersStatisticsDotColor,
  dashboardCustomersStatisticsTextColor,
} from '../../../../styles/colors';

interface StatisticCardProps {
  label: string;
  change: number;
  statisticValue: string;
  value: string;
  onSelect: (value: number | string) => void;
  isSelected: boolean;
  style?: StyleProp<ViewStyle>;
}

const StatisticCard = ({
  label,
  value,
  change,
  onSelect,
  isSelected,
  style,
  statisticValue,
}: StatisticCardProps) => (
  <SelectableCard
    style={[styles.main, style]}
    value={value}
    onSelect={onSelect}
    isSelected={isSelected}
  >
    <View style={styles.headerContainer}>
      <View style={styles.header}>
        <View style={styles.dot} />
        <Text style={styles.headerText}>{label}</Text>
      </View>

      <StatisticBadge value={change} />
    </View>

    <Text style={styles.value}>{statisticValue}</Text>
  </SelectableCard>
);

const styles = StyleSheet.create({
  main: {
    paddingLeft: 8,
    paddingRight: 15,
    paddingTop: 15,
    paddingBottom: 22,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    backgroundColor: dashboardCustomersStatisticsDotColor,
    width: 8,
    height: 8,
    borderRadius: 50,
  },
  headerText: {
    fontSize: 10,
    fontFamily: 'Poppins-Medium',
    color: dashboardCustomersStatisticsTextColor,
    paddingLeft: 5,
  },
  value: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: dashboardCustomersStatisticsTextColor,
    paddingLeft: 12,
  },
});

export default StatisticCard;
