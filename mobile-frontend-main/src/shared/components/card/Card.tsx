import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { cardBackgroundColor, cardShadowColor } from '../../../styles/colors';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const Card = ({ children, style }: CardProps) => (
  <View style={[styles.card, style]}>{children}</View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: cardBackgroundColor,
    borderRadius: 10,
    zIndex: 3,
    elevation: 3,
    shadowOffset: {
      width: 3,
      height: 3,
    },
    shadowRadius: 5,
    shadowOpacity: 1,
    shadowColor: cardShadowColor,
  },
});

export default Card;
