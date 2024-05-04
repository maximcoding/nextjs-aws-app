import React, { useCallback, useMemo } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import {
  profileRingOptionBorderColor,
  profileRingOptionDarkTextColor,
  profileRingOptionLabelTextColor,
  profileRingOptionShadowColor,
} from '../../../styles/colors';
import ProfileRing from '../profileRing/ProfileRing';

const isAndroid = Platform.OS === 'android';

interface ProfileRingOptionProps {
  value: string | null;
  label: string;
  onPress: (value: string | null) => void;
  isActive: boolean;
  image: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  color?: string | null;
  theme?: 'light' | 'dark';
  numberOfLines?: number;
  size?: number;
}

const ProfileRingOption = ({
  value,
  label,
  onPress,
  isActive,
  image,
  style,
  color,
  theme,
  numberOfLines = 1,
  size = 50,
}: ProfileRingOptionProps) => {
  const handleOnPress = useCallback(() => onPress(value), [onPress, value]);

  const profileRingStyle = useMemo(() => {
    if (isActive) {
      return {
        ...styles.profileRingActive,
        shadowColor: color || profileRingOptionShadowColor,
      };
    }

    return theme === 'light'
      ? styles.profileRingInactiveLight
      : styles.profileRingInactiveDark;
  }, [isActive, theme, color]);

  return (
    <Pressable style={[styles.main, style]} onPress={handleOnPress}>
      <ProfileRing
        style={[
          profileRingStyle,
          { borderColor: color || profileRingOptionBorderColor },
        ]}
        image={image}
        size={size}
      />
      <Text
        style={{
          ...styles.label,
          color:
            theme === 'light'
              ? profileRingOptionLabelTextColor
              : profileRingOptionDarkTextColor,
        }}
        numberOfLines={numberOfLines}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  main: {
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    paddingTop: 5,
  },
  profileRingInactiveLight: {
    backgroundColor: 'transparent',
  },
  profileRingInactiveDark: {
    opacity: 0.4,
  },
  profileRingActive: {
    zIndex: 3,
    elevation: 3,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowRadius: 8,
    shadowOpacity: 100,
    borderWidth: isAndroid ? 3 : 1,
  },
});

export default ProfileRingOption;
