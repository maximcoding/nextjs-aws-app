import { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import React, { useMemo } from 'react';
import Animated from 'react-native-reanimated';

const Backdrop = ({ style }: BottomSheetBackdropProps) => {
  const containerStyle = useMemo(
    () => [
      style,
      {
        backgroundColor: '#000000',
        opacity: 0.65,
      },
    ],
    [style]
  );

  return <Animated.View style={containerStyle} />;
};

export default Backdrop;
