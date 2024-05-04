import React, { useCallback, useMemo } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LineChart as KitLineChart } from 'react-native-chart-kit';

import {
  lineChartBorderColor,
  lineChartLabelTextColor,
  lineChartLineColor,
} from '../../../../styles/colors';
import { convertStatistic } from '../../../../utils/convertStatistic';

interface LineChartProps {
  data: Array<number>;
  width: number;
  height: number;
  startPeriodLabel: string;
  endPeriodLabel: string;
  style?: StyleProp<ViewStyle>;
  pointsToHide?: number[];
  hideStroke?: boolean;
}

const LineChart = ({
  data,
  width,
  height,
  style,
  startPeriodLabel,
  endPeriodLabel,
  pointsToHide = [],
  hideStroke = false,
}: LineChartProps) => {
  const dataset = useMemo(
    () => ({
      labels: [],
      datasets: [
        {
          data,
        },
      ],
    }),
    [data]
  );

  const formatLabels = useCallback(
    (value: string) => convertStatistic(Number(value)),
    []
  );

  return (
    <View style={style}>
      <KitLineChart
        style={styles.chart}
        data={dataset}
        width={width + 50}
        height={height}
        bezier
        fromZero
        segments={5}
        withVerticalLines={false}
        withVerticalLabels={false}
        chartConfig={{
          // if set to 0, it defaults to 2 XD
          strokeWidth: hideStroke ? 0.1 : 2,
          backgroundGradientFrom: 'white',
          backgroundGradientTo: 'white',
          color: () => lineChartLineColor,
          labelColor: () => '#404040',
          propsForBackgroundLines: {
            stroke: lineChartBorderColor,
          },
          propsForLabels: {
            fontSize: 8,
          },
        }}
        formatYLabel={formatLabels}
        hidePointsAtIndex={pointsToHide}
      />

      <View style={styles.labelContainer}>
        <Text style={styles.label}>{startPeriodLabel}</Text>
        <Text style={styles.label}>{endPeriodLabel}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chart: {
    marginLeft: -20,
    marginRight: 30,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -15,
    marginLeft: 50,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Poppins-Medium',
    color: lineChartLabelTextColor,
  },
});

export default LineChart;
