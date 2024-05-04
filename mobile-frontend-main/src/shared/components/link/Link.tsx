import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { linkTextColor } from '../../../styles/colors';

interface LinkProps {
  onPress: () => void;
  text: string;
  style?: Record<string, string | number>;
  showUnderline?: boolean;
}

const Link = ({ onPress, text, style, showUnderline }: LinkProps) => (
  <Pressable onPress={onPress}>
    <Text
      style={[styles.text, style, showUnderline ? styles.withUnderline : {}]}
    >
      {text}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  text: {
    color: linkTextColor,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  withUnderline: {
    textDecorationLine: 'underline',
  },
});

export default Link;
