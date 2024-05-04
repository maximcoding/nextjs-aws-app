import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import SearchIcon from '../../images/magnifying-glass-browser.svg';
import {
  searchInputBackgroundColor,
  searchInputFocusedBorderColor,
  searchInputPlaceholderTextColor,
} from '../../styles/colors';

interface UseSearchProps<T> {
  data: Array<T>;
  searchBy: Extract<keyof T, string>;
}

interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const useSearch = <T extends Record<string, unknown>>({
  data,
  searchBy,
}: UseSearchProps<T>) => {
  const [searchPhrase, setSearchPhrase] = useState<string>('');

  const searchedData = useMemo(
    () =>
      data.filter((item) => {
        // return all elements when not searching anything
        if (!searchPhrase) {
          return true;
        }

        if (typeof item[searchBy] !== 'string') {
          return true;
        }

        return (item[searchBy] as string)
          .toLowerCase()
          .includes(searchPhrase.toLowerCase());
      }),
    [data, searchPhrase, searchBy]
  );

  return {
    searchedData,
    searchPhrase,
    setSearchPhrase,
  };
};

export const Search = ({ value, onChange, placeholder }: SearchProps) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const handleOnFocus = useCallback(() => setIsFocused(true), []);
  const handleOnBlur = useCallback(() => setIsFocused(false), []);

  return (
    <View
      // eslint-disable-next-line react-native/no-inline-styles
      style={{
        ...styles.inputContainer,
        borderColor: isFocused ? searchInputFocusedBorderColor : '',
        borderWidth: isFocused ? 0.5 : 0,
      }}
    >
      <TextInput
        style={styles.input}
        onChangeText={onChange}
        value={value}
        placeholder={placeholder}
        onFocus={handleOnFocus}
        onBlur={handleOnBlur}
        placeholderTextColor={searchInputPlaceholderTextColor}
      />
      <SearchIcon />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: searchInputBackgroundColor,
    height: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  input: {
    flex: 1,
    paddingRight: 10,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
  },
});

export default useSearch;
