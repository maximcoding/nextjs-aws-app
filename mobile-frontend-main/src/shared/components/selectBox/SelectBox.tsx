import React, { useCallback } from 'react';
import {
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import TickIcon from '../../../images/select-box-tick-icon.svg';
import {
  selectBoxBackgroundColor,
  selectBoxBorderColor,
  selectBoxDisabledBackgroundColor,
  selectBoxSelectedBorderColor,
} from '../../../styles/colors';

export enum BadgeIcon {
  Tick = 'tick',
  Facebook = 'facebook',
  Instagram = 'instagram',
}

export enum Mode {
  Selection = 'selection',
  Trigger = 'trigger',
  Display = 'display',
}

interface SelectBoxProps {
  image: React.ReactNode;
  description: string;
  mode: Mode;
  value?: string;
  isSelected: boolean;
  onPress?: (value?: string) => void;
  isBadgeVisible?: boolean;
  badgeIcon?: BadgeIcon;
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  centerImages?: boolean;
  // TODO: Remove after enabling TikTok social integration
  disabled?: boolean;
}

const SelectBox = ({
  image,
  description,
  mode,
  value,
  isSelected,
  onPress,
  isBadgeVisible,
  badgeIcon = BadgeIcon.Tick,
  width,
  height,
  style,
  textStyle,
  centerImages,
  disabled,
}: SelectBoxProps) => {
  const renderBadgeIcon = useCallback(
    (badgeWidth: number, badgeHeight: number) => {
      switch (badgeIcon) {
        case BadgeIcon.Tick:
          return <TickIcon width={badgeWidth} height={badgeHeight} />;
        case BadgeIcon.Facebook:
          return (
            <Image
              style={{ width: badgeWidth, height: badgeHeight }}
              source={require('../../../images/select-box-facebook-icon.png')}
            />
          );
        case BadgeIcon.Instagram:
          return (
            <Image
              style={{ width: badgeWidth, height: badgeHeight }}
              source={require('../../../images/select-box-instagram-icon.png')}
            />
          );
        default:
          return <TickIcon />;
      }
    },
    [badgeIcon]
  );

  const handleOnTrigger = useCallback(() => {
    if (isSelected) {
      return;
    }

    if (onPress) {
      onPress();
    }
  }, [isSelected, onPress]);

  const handleOnSelect = useCallback(
    () => onPress && onPress(value),
    [onPress, value]
  );

  const handleOnPress = useCallback(() => {
    if (mode === Mode.Trigger) {
      return handleOnTrigger();
    }

    if (mode === Mode.Selection) {
      return handleOnSelect();
    }
  }, [mode, handleOnTrigger, handleOnSelect]);

  return (
    <Pressable
      style={[
        styles.main,
        {
          borderColor: isSelected
            ? selectBoxSelectedBorderColor
            : selectBoxBorderColor,
          backgroundColor: disabled
            ? selectBoxDisabledBackgroundColor
            : selectBoxBackgroundColor,
          width,
          height,
        },
        style,
      ]}
      onPress={handleOnPress}
      disabled={disabled}
    >
      {isBadgeVisible && (
        <View style={styles.badge}>{renderBadgeIcon(20, 20)}</View>
      )}
      <View
        style={[
          styles.imageContainer,
          centerImages ? styles.imageContainerCentered : null,
        ]}
      >
        {image}
      </View>
      <Text style={[styles.description, textStyle]} numberOfLines={2}>
        {description}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  main: {
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingTop: 8,
    paddingHorizontal: 5,
  },
  badge: {
    position: 'absolute',
    right: 2,
    top: 2,
    width: 20,
    height: 20,
    zIndex: 3,
    elevation: 3,
    shadowOffset: {
      width: 3,
      height: 3,
    },
    shadowColor: '#0000001A',
    shadowRadius: 5,
    shadowOpacity: 100,
  },
  imageContainer: {
    flex: 1,
  },
  imageContainerCentered: {
    justifyContent: 'center',
  },
  description: {
    fontSize: 10,
    maxHeight: 60,
    paddingVertical: 10,
    fontFamily: 'Poppins-Regular',
  },
});

export default SelectBox;
