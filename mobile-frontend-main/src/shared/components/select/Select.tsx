import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  selectOptionBackground,
  selectOptionSelectedBackground,
  selectOptionSelectedTextColor,
  selectOptionTextColor,
} from '../../../styles/colors';

interface SelectOptionProps {
  value: string;
  label: string;
  onSelect: (value: string) => void;
  isSelected: boolean;
}

const SelectOption = ({
  value,
  label,
  onSelect,
  isSelected,
}: SelectOptionProps) => {
  const handleOnPress = useCallback(() => onSelect(value), [onSelect, value]);

  return (
    <Pressable
      style={[
        styles.selectOption,
        isSelected ? styles.selectOptionSelected : null,
      ]}
      onPress={handleOnPress}
    >
      <Text
        style={[
          styles.selectOptionText,
          isSelected ? styles.selectOptionSelectedText : null,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

interface SelectProps {
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
  value?: string | null;
  creatable?: boolean;
  createText?: string;
  onCreatePress?: () => void;
}

const Select = ({
  options,
  onChange,
  value,
  creatable,
  createText,
  onCreatePress,
}: SelectProps) => {
  const renderOptions = useCallback(
    () =>
      options.map((option) => (
        <SelectOption
          key={option.value}
          value={option.value}
          label={option.label}
          onSelect={onChange}
          isSelected={option.value === value}
        />
      )),
    [options, onChange, value]
  );

  const isCreatable = useMemo(
    () => creatable && createText && onCreatePress,
    [creatable, createText, onCreatePress]
  );

  return (
    <View style={styles.main}>
      {isCreatable && (
        <Pressable style={styles.selectOption} onPress={onCreatePress}>
          <Text style={styles.selectOptionText}>{createText}</Text>
        </Pressable>
      )}
      {renderOptions()}
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -2.5,
    marginVertical: -2.5,
  },
  selectOption: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2.5,
    marginVertical: 2.5,
    backgroundColor: selectOptionBackground,
    borderRadius: 50,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  selectOptionSelected: {
    backgroundColor: selectOptionSelectedBackground,
  },
  selectOptionText: {
    fontSize: 10,
    color: selectOptionTextColor,
    fontFamily: 'Poppins-Light',
  },
  selectOptionSelectedText: {
    color: selectOptionSelectedTextColor,
  },
});

export default Select;
