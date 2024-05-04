import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  defaultButtonBackgroundColor,
  defaultButtonLoaderColor,
  defaultButtonTextColor,
  disabledButtonBackgroundColor,
  secondaryButtonBackgroundColor,
  secondaryButtonBorderColor,
  secondaryButtonLoaderColor,
  secondaryButtonPressedBackgroundColor,
  secondaryButtonTextColor,
  warningButtonBackgroundColor,
  warningButtonLoaderColor,
  warningButtonTextColor,
} from '../../../styles/colors';
import { appHorizontalPadding } from '../../../styles/constants';

export enum ButtonType {
  Default = 'defaultButton',
  Secondary = 'secondaryButton',
  Warning = 'warningButton',
}

export interface ButtonProps {
  onPress: () => void;
  title: string;
  type?: ButtonType;
  style?: Record<
    string,
    | string
    | number
    | Record<string, string | number>
    | Record<string, Record<string, string | number>[]>
  >;
  isLoading?: boolean;
  disabled?: boolean;
  floating?: boolean;
  textStyles?: Record<string, string | number>;
  endIcon?: React.ReactElement;
  startIcon?: React.ReactElement;
}

const Button = ({
  onPress,
  title,
  type = ButtonType.Default,
  style,
  isLoading = false,
  disabled = false,
  floating = false,
  textStyles,
  endIcon,
  startIcon,
}: ButtonProps) => {
  const { width } = useWindowDimensions();
  const floatingButtonWidth = useMemo(
    () => width - 2 * appHorizontalPadding,
    [width]
  );

  const stylesByType = useMemo(() => {
    const stylesMapper = {
      [ButtonType.Default]: defaultButtonStyles,
      [ButtonType.Secondary]: secondaryButtonStyles,
      [ButtonType.Warning]: warningButtonStyles,
    };

    return stylesMapper[type];
  }, [type]);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        stylesByType.container,
        {
          opacity: pressed && type === ButtonType.Default ? 0.8 : 1,
          backgroundColor:
            pressed && type === ButtonType.Secondary
              ? secondaryButtonPressedBackgroundColor
              : stylesByType.container.backgroundColor,
        },
        disabled
          ? { backgroundColor: disabledButtonBackgroundColor, borderWidth: 0 }
          : {},
        floating
          ? { ...styles.floatingContainer, width: floatingButtonWidth }
          : null,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || isLoading}
    >
      {isLoading ? (
        <ActivityIndicator
          color={stylesByType.loader.color}
          testID="ActivityIndicator"
        />
      ) : (
        <View style={styles.textRow}>
          {startIcon && <View style={styles.icon}>{startIcon}</View>}
          <Text
            style={[
              styles.text,
              stylesByType.text,
              disabled ? { color: defaultButtonTextColor } : {},
              textStyles,
            ]}
          >
            {title}
          </Text>
          {endIcon && <View style={styles.icon}>{endIcon}</View>}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 30,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingContainer: {
    position: 'absolute',
    marginHorizontal: appHorizontalPadding,
  },
  text: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  textRow: {
    display: 'flex',
    flexDirection: 'row',
    gap: 5,
  },
  icon: {
    display: 'flex',
    justifyContent: 'center',
    alignContent: 'center',
  },
});

const defaultButtonStyles = StyleSheet.create({
  container: {
    backgroundColor: defaultButtonBackgroundColor,
  },
  text: {
    color: defaultButtonTextColor,
  },
  loader: {
    color: defaultButtonLoaderColor,
  },
});

const secondaryButtonStyles = StyleSheet.create({
  container: {
    backgroundColor: secondaryButtonBackgroundColor,
    borderColor: secondaryButtonBorderColor,
    borderWidth: 1.5,
  },
  text: {
    color: secondaryButtonTextColor,
  },
  loader: {
    color: secondaryButtonLoaderColor,
  },
});

const warningButtonStyles = StyleSheet.create({
  container: {
    backgroundColor: warningButtonBackgroundColor,
  },
  text: {
    color: warningButtonTextColor,
  },
  loader: {
    color: warningButtonLoaderColor,
  },
});

export default Button;
