import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import {
  profileRingBackgroundColor,
  profileRingDefaultBorderColor,
  profileRingShadowColor,
} from '../../../styles/colors';

interface ProfileRingProps {
  image: React.ReactNode;
  size: number;
  style?: StyleProp<ViewStyle>;
  showShadow?: boolean;
}

const ProfileRing = ({ image, size, style, showShadow }: ProfileRingProps) => (
  <View
    style={[
      styles.main,
      { width: size, height: size },
      showShadow ? styles.shadow : null,
      style,
    ]}
  >
    {image}
  </View>
);

const styles = StyleSheet.create({
  main: {
    borderWidth: 1,
    borderRadius: 100,
    borderColor: profileRingDefaultBorderColor,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: profileRingBackgroundColor,
  },
  shadow: {
    zIndex: 3,
    elevation: 3,
    shadowOffset: {
      width: 6,
      height: 6,
    },
    shadowRadius: 6,
    shadowOpacity: 1,
    shadowColor: profileRingShadowColor,
  },
});

export default ProfileRing;
