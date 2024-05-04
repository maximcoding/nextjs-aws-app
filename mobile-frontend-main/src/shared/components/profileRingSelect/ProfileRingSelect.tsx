import randomColor from 'randomcolor';
import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import MockedStoreImage from '../../../images/dashboard-main-icon.svg';
import RulrrLogoIcon from '../../../images/rulrr-logo-icon.svg';
import {
  profileRingSelectDarkTextColor,
  profileRingSelectRightRingLabelTextColor,
  profileRingSelectRightRingShadowColor,
} from '../../../styles/colors';
import ProfileRing from '../profileRing/ProfileRing';
import ProfileRingOption from './ProfileRingOption';

interface ProfileRingSelectProps {
  options: Array<{ value: string; label: string }>;
  onPress: (value: string | null) => void;
  value: Array<string>;
  onRightRingPress: () => void;
  rightRingLabel: string;
  rightRingStyle?: StyleProp<ViewStyle>;
  rightRingImage?: React.ReactNode;
  theme?: 'light' | 'dark';
}

const ProfileRingSelect = ({
  options,
  onPress,
  value = [],
  onRightRingPress,
  rightRingLabel,
  rightRingImage,
  rightRingStyle,
  theme = 'light',
}: ProfileRingSelectProps) => {
  const areAllValuesActive = useMemo(() => {
    const optionsNotPresentInValue = options.filter(
      (option) => !value.includes(option.value)
    );

    return optionsNotPresentInValue.length === 0;
  }, [options, value]);

  const ringsColors = useMemo(
    () => randomColor({ count: options.length - 1, luminosity: 'bright' }),
    [options]
  );

  const renderStores = useCallback(
    () =>
      options.map((option, index) => (
        <ProfileRingOption
          style={styles.store}
          key={option.value}
          value={option.value}
          label={option.label}
          onPress={onPress}
          image={<MockedStoreImage fill="black" width={30} height={30} />}
          isActive={!areAllValuesActive && value.includes(option.value)}
          color={index !== 0 ? ringsColors[index - 1] : null}
          theme={theme}
        />
      )),
    [options, onPress, areAllValuesActive, value, ringsColors, theme]
  );

  return (
    <View style={styles.main}>
      <View style={styles.storesContainer}>{renderStores()}</View>

      <Pressable style={styles.rightRingContainer} onPress={onRightRingPress}>
        <ProfileRing
          style={[
            areAllValuesActive
              ? styles.rightRingActive
              : styles.rightRingInactive,
            rightRingStyle,
          ]}
          image={rightRingImage || <RulrrLogoIcon />}
          size={50}
        />
        <Text
          style={{
            ...styles.rightRingLabel,
            color:
              theme === 'light'
                ? profileRingSelectRightRingLabelTextColor
                : profileRingSelectDarkTextColor,
          }}
        >
          {rightRingLabel}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storesContainer: {
    flexDirection: 'row',
    marginHorizontal: -10,
  },
  store: {
    marginHorizontal: 10,
  },
  rightRingContainer: {
    alignItems: 'center',
  },
  rightRingInactive: {
    backgroundColor: 'transparent',
  },
  rightRingActive: {
    zIndex: 3,
    elevation: 3,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowRadius: 5,
    shadowOpacity: 100,
    shadowColor: profileRingSelectRightRingShadowColor,
  },
  rightRingLabel: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    paddingTop: 8,
  },
});

export default ProfileRingSelect;
