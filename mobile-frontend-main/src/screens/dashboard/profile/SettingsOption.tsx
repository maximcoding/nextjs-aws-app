import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import ArrowRight from '../../../images/arrow-right-icon.svg';
import {
  dashboardProfileBottomBorderColor,
  dashboardProfileTextColor,
} from '../../../styles/colors';

interface SettingsOptionProps {
  onPress: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

const SettingsOption = ({
  disabled = false,
  onPress,
  label,
  style,
}: SettingsOptionProps) => (
  <Pressable style={[styles.main, style]} onPress={onPress} disabled={disabled}>
    <Text style={styles.label}>{label}</Text>
    <ArrowRight />
  </Pressable>
);

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: dashboardProfileBottomBorderColor,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: dashboardProfileTextColor,
  },
});

export default SettingsOption;
