import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import {
  appTextColor,
  locationDetailValueTextColor,
} from '../../../styles/colors';

interface LocationDetailProps {
  label: string;
  value?: string;
  emptyValuePlaceholder?: string;
  style?: StyleProp<ViewStyle>;
}

const LocationDetail = ({
  label,
  value,
  emptyValuePlaceholder = '-',
  style,
}: LocationDetailProps) => (
  <View style={[styles.container, style]}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || emptyValuePlaceholder}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2.5,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: appTextColor,
  },
  value: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: locationDetailValueTextColor,
  },
});

export default LocationDetail;
