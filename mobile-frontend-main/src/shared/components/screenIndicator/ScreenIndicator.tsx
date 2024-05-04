import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import ActiveDot from '../../../images/screen-indicator-active-icon.svg';
import InactiveDot from '../../../images/screen-indicator-inactive-icon.svg';

interface ScreenIndicatorProps {
  screens: number;
  activeScreen: number;
}

const ScreenIndicator = ({ screens, activeScreen }: ScreenIndicatorProps) => {
  const renderDots = useCallback(() => {
    const initDotsArray = new Array(screens).fill(0);

    return initDotsArray.map((_: number, index: number) => (
      <View key={index} style={styles.dot}>
        {index < activeScreen ? <ActiveDot /> : <InactiveDot />}
      </View>
    ));
  }, [screens, activeScreen]);

  return <View style={styles.main}>{renderDots()}</View>;
};

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    marginHorizontal: 4,
  },
});

export default ScreenIndicator;
