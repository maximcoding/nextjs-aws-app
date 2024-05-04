import React, { useCallback } from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import {
  selectableCardBorderColor,
  selectableCardUnselectedBorderColor,
} from '../../../styles/colors';
import Card from '../card/Card';

interface SelectableCardProps {
  children: React.ReactNode;
  value: string | number;
  onSelect: (value: string | number) => void;
  isSelected: boolean;
  style?: StyleProp<ViewStyle>;
}

const SelectableCard = ({
  children,
  value,
  onSelect,
  isSelected,
  style,
}: SelectableCardProps) => {
  const handleOnSelect = useCallback(() => onSelect(value), [onSelect, value]);

  return (
    <Pressable onPress={handleOnSelect}>
      <Card
        style={[
          styles.cardShadow,
          isSelected ? styles.selectedCard : styles.unselectedCard,
          style,
        ]}
      >
        {children}
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  selectedCard: {
    borderWidth: 1,
    borderColor: selectableCardBorderColor,
  },
  unselectedCard: {
    borderWidth: 1,
    borderColor: selectableCardUnselectedBorderColor,
  },
  cardShadow: {
    shadowOffset: {
      width: 2,
      height: 5,
    },
    shadowRadius: 20,
  },
});

export default SelectableCard;
