import React, { useCallback, useMemo } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import ArrowDown from '../../../images/arrow-down-icon.svg';
import ArrowUp from '../../../images/arrow-up-icon.svg';
import {
  statisticBadgeDecreaseBackgroundColor,
  statisticBadgeDecreaseColor,
  statisticBadgeIncreaseBackgroundColor,
  statisticBadgeIncreaseColor,
} from '../../../styles/colors';

interface StatisticsBadgeProps {
  value: number;
  style?: StyleProp<ViewStyle>;
}

enum StatisticStatus {
  Increase = 'increase',
  Decrease = 'decrease',
}

const StatisticBadge = ({ value, style }: StatisticsBadgeProps) => {
  const status = useMemo(() => {
    const sign = Math.sign(value);

    if (sign === 1 || sign === 0) {
      return StatisticStatus.Increase;
    }

    return StatisticStatus.Decrease;
  }, [value]);

  const renderValue = useCallback(
    () => (status === StatisticStatus.Increase ? `+${value}%` : `${value}%`),
    [status, value]
  );

  return (
    <View
      style={[
        styles.main,
        {
          backgroundColor:
            status === StatisticStatus.Increase
              ? statisticBadgeIncreaseBackgroundColor
              : statisticBadgeDecreaseBackgroundColor,
        },
        style,
      ]}
    >
      {status === StatisticStatus.Increase ? (
        <ArrowUp fill={statisticBadgeIncreaseColor} />
      ) : (
        <ArrowDown fill={statisticBadgeDecreaseColor} />
      )}

      <Text
        style={{
          ...styles.text,
          color:
            status === StatisticStatus.Increase
              ? statisticBadgeIncreaseColor
              : statisticBadgeDecreaseColor,
        }}
      >
        {renderValue()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  text: {
    fontSize: 8,
    fontFamily: 'Poppins-SemiBold',
    paddingLeft: 5,
  },
});

export default StatisticBadge;
