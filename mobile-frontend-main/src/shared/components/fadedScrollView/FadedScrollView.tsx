import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';

interface FadedScrollViewProps {
  children: React.ReactNode;
  showTopFade?: boolean;
  showBottomFade?: boolean;
  style?: StyleProp<ViewStyle>;
  onScrollToEnd?: () => void;
}

const SCROLL_POSITION_OFFSET = 20;
const SCROLL_EVENT_THROTTLE = 400;
const FADE_HEIGHT = 40;

const FadedScrollView = ({
  children,
  showBottomFade = true,
  showTopFade = false,
  style,
  onScrollToEnd,
  ...otherProps
}: FadedScrollViewProps & ScrollViewProps) => {
  const [isCloseToTop, setIsCloseToTop] = useState<boolean>(true);
  const [isCloseToBottom, setIsCloseToBottom] = useState<boolean>(false);
  const [topFadeOffset, setTopFadeOffset] = useState<number>(0);
  const [bottomFadeOffset, setBottomFadeOffset] = useState<number>(0);

  const trackScrollPosition = useCallback(
    ({ nativeEvent }: { nativeEvent: NativeScrollEvent }) => {
      const _isCloseToTop =
        nativeEvent.contentOffset.y <= SCROLL_POSITION_OFFSET;

      const _isCloseToBottom =
        nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height <=
        nativeEvent.contentOffset.y + SCROLL_POSITION_OFFSET;

      setIsCloseToTop(_isCloseToTop);
      setIsCloseToBottom(_isCloseToBottom);
    },
    []
  );

  useEffect(() => {
    if (isCloseToBottom) {
      setIsCloseToBottom(false);
      onScrollToEnd?.();
    }
  }, [isCloseToBottom, onScrollToEnd]);

  const trackViewSize = useCallback((event: LayoutChangeEvent) => {
    const yOffset = event.nativeEvent.layout.y;
    const componentHeight = event.nativeEvent.layout.height;

    setTopFadeOffset(yOffset);
    setBottomFadeOffset(yOffset + componentHeight - FADE_HEIGHT);
  }, []);

  return (
    <>
      <ScrollView
        style={[style]}
        onScroll={trackScrollPosition}
        scrollEventThrottle={SCROLL_EVENT_THROTTLE}
        onLayout={trackViewSize}
        {...otherProps}
      >
        {children}
      </ScrollView>
      {!isCloseToTop && showTopFade && (
        <LinearGradient
          colors={['rgba(0,0,0,0.2)', 'transparent']}
          style={[styles.fade, { top: topFadeOffset }]}
        />
      )}
      {!isCloseToBottom && showBottomFade && (
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.2)']}
          style={[styles.fade, { top: bottomFadeOffset }]}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  fade: {
    position: 'absolute',
    width: '100%',
    height: FADE_HEIGHT,
  },
});

export default FadedScrollView;
