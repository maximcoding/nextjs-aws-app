import { openURL } from 'expo-linking';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { linkTextColor } from '../../styles/colors';

interface ExternalLinkProps {
  redirectTo: string;
  text: string;
  style?: Record<string, string | number>;
}

const ExternalLink = ({ redirectTo, text, style }: ExternalLinkProps) => {
  const handleOnPress = useCallback(() => openURL(redirectTo), [redirectTo]);

  return (
    <Pressable onPress={handleOnPress}>
      <Text style={[styles.text, style]}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  text: {
    color: linkTextColor,
    fontSize: 12,
  },
});

export default ExternalLink;
