import { format } from 'date-fns';
import React, { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import LineChart from '../../../shared/components/charts/lineChart/LineChart';
import { appHorizontalPadding } from '../../../styles/constants';

interface StatisticsChartProps {
  data: number[];
  from: Date;
  to: Date;
}

const StatisticsChart = ({ data, from, to }: StatisticsChartProps) => {
  const { width } = useWindowDimensions();

  const chartWidth = useMemo(
    () => width - appHorizontalPadding * 2 - 48,
    [width]
  );

  const {
    data: chartData,
    pointsToHide,
    hideStroke,
  } = useMemo(() => {
    if (data.length > 1) {
      return { data };
    }

    if (data.length === 1) {
      return {
        data: [0, 0, 0, data[0], 0, 0, 0],
        pointsToHide: [0, 1, 2, 4, 5, 6],
        hideStroke: true,
      };
    }
    return {
      data,
    };
  }, [data]);

  return (
    <LineChart
      width={chartWidth}
      height={160}
      startPeriodLabel={format(from, 'dd/MM')}
      endPeriodLabel={format(to, 'dd/MM')}
      data={chartData}
      pointsToHide={pointsToHide}
      hideStroke={hideStroke}
    />
  );
};

export default StatisticsChart;
