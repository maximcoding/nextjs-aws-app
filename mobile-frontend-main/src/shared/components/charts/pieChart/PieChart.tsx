import React, { useMemo } from 'react';
import { View } from 'react-native';
import { PieChart as KitPieChart } from 'react-native-chart-kit';

import { pieChartLegendTextColor } from '../../../../styles/colors';

interface PieChartProps {
  width: number;
  height: number;
  data: Array<{ label: string; value: number }>;
}

const chartSupportedColors = [
  '#3FD3F1',
  '#CEECF2',
  '#F9A655',
  '#FAD4AF',
  '#709F54',
  '#E0FFD6',
];

const PieChart = ({ width, height, data }: PieChartProps) => {
  const dataset = useMemo(
    () =>
      data.map((element, index) => ({
        name: element.label,
        value: element.value,
        color: chartSupportedColors[index] || chartSupportedColors[0],
        legendFontColor: pieChartLegendTextColor,
        legendFontSize: 10,
      })),
    [data]
  );

  return (
    <View>
      <KitPieChart
        data={dataset}
        width={width}
        height={height}
        accessor="value"
        backgroundColor="transparent"
        paddingLeft="0"
        chartConfig={{
          color: () => 'transparent',
          labelColor: () => '#404040',
        }}
      />
    </View>
  );
};

export default PieChart;
