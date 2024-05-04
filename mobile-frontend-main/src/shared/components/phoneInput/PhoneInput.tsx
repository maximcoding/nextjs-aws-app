import countryCodes, { CountryProperty } from 'country-codes-list';
import React, { useCallback, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import CountryFlag from 'react-native-country-flag';
import RNPickerSelect from 'react-native-picker-select';

import ErrorMark from '../../../images/input-error-mark.svg';
import SuccessMark from '../../../images/input-success-mark.svg';
import {
  appTextColor,
  inputPlaceholderTextColor,
  phoneInputBorderColor,
  phoneInputErrorTextColor,
  phoneInputFocusBorderColor,
} from '../../../styles/colors';

interface PhoneInputProps {
  phoneNumber: string;
  phonePrefix: string;
  countryCode: string;
  onChange: (value: {
    number: string;
    prefix: string;
    countryCode: string;
  }) => void;
  onBlur: () => void;
  error?: string;
  showEndEditingMark?: boolean;
  placeholder?: string;
}

const PhoneInput = ({
  phoneNumber,
  phonePrefix,
  countryCode,
  onChange,
  onBlur,
  error,
  showEndEditingMark,
  placeholder,
}: PhoneInputProps) => {
  const [countryIsoCode, setCountryIsoCode] = useState<string>(countryCode);
  const [borderColor, setBorderColor] = useState<string>(phoneInputBorderColor);
  const [isEditingFinished, setIsEditingFinished] = useState<boolean>(false);

  const countryNameAndCodesList = useMemo(
    () =>
      countryCodes.customArray(
        {
          name: '{countryNameEn}',
          isoCode: '{countryCode}',
          dialCode: '+{countryCallingCode}',
        },
        {
          sortDataBy: 'countryNameEn',
        }
      ),
    []
  );

  const countryDialCodeMap = useMemo(
    () =>
      countryCodes.customList(
        CountryProperty?.countryCode,
        '+{countryCallingCode}'
      ),
    []
  );

  const mappedCountries = useMemo(
    () =>
      countryNameAndCodesList.map(
        ({
          name,
          isoCode,
          dialCode,
        }: {
          name: string;
          isoCode: string;
          dialCode: string;
        }) => ({
          label: `(${dialCode}) ${name}`,
          value: isoCode,
          inputLabel: dialCode,
        })
      ),
    [countryNameAndCodesList]
  );

  const canShowSuccessMark = useMemo(
    () => showEndEditingMark && isEditingFinished && !error,
    [showEndEditingMark, isEditingFinished, error]
  );

  const handleOnPhoneNumberChange = useCallback(
    (newValue: string) =>
      onChange({
        number: newValue,
        prefix: phonePrefix,
        countryCode: countryIsoCode,
      }),
    [onChange, phonePrefix, countryIsoCode]
  );

  const handleOnPhonePrefixChange = useCallback(
    (newValue: string) => {
      setCountryIsoCode(newValue);
      onChange({
        number: phoneNumber,
        prefix: countryDialCodeMap[newValue],
        countryCode: newValue,
      });
      if (Platform.OS === 'android') {
        onBlur();
      }
    },
    [setCountryIsoCode, phoneNumber, onChange, countryDialCodeMap, onBlur]
  );

  const handleOnFocus = useCallback(() => {
    setBorderColor(phoneInputFocusBorderColor);
  }, [setBorderColor]);

  const handleOnBlur = useCallback(() => {
    setBorderColor(phoneInputBorderColor);
    onBlur();
  }, [setBorderColor, onBlur]);

  const handleOnEndEditing = useCallback(
    () => setIsEditingFinished(true),
    [setIsEditingFinished]
  );

  return (
    <View>
      <View style={styles.container}>
        <View style={styles.countryPicker}>
          <CountryFlag size={20} isoCode={countryIsoCode} />
          <RNPickerSelect
            onValueChange={handleOnPhonePrefixChange}
            items={mappedCountries}
            value={countryIsoCode}
            onClose={onBlur}
            useNativeAndroidPickerStyle={false}
            placeholder={{}}
            style={{
              inputIOSContainer: styles.inputIOSContainer,
              inputAndroidContainer: styles.inputAndroidContainer,
              inputIOS: styles.input,
              inputAndroid: styles.input,
            }}
            touchableWrapperProps={{
              style: styles.touchableWrapper,
            }}
            fixAndroidTouchableBug
          />
        </View>

        <View style={{ ...styles.phoneInputContainer, borderColor }}>
          <TextInput
            style={styles.phoneInput}
            value={phoneNumber}
            onChangeText={handleOnPhoneNumberChange}
            onBlur={handleOnBlur}
            onFocus={handleOnFocus}
            placeholder={placeholder}
            keyboardType="number-pad"
            onEndEditing={handleOnEndEditing}
            placeholderTextColor={inputPlaceholderTextColor}
          />
          {error && <ErrorMark />}
          {canShowSuccessMark && <SuccessMark />}
        </View>
      </View>
      {error && <Text style={styles.errorMessage}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', marginBottom: 10 },
  countryPicker: {
    height: 50,
    width: 120,
    borderWidth: 0.5,
    borderColor: phoneInputBorderColor,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
  },
  inputIOSContainer: { flexDirection: 'row', height: '100%' },
  inputAndroidContainer: {
    flexDirection: 'row',
    height: '100%',
  },
  input: {
    fontFamily: 'Poppins-Light',
    color: appTextColor,
  },
  touchableWrapper: {
    paddingLeft: 10,
    width: 78,
  },
  phoneInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    borderWidth: 0.5,
    borderRadius: 10,
    marginLeft: 10,
    paddingHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    paddingRight: 10,
    fontFamily: 'Poppins-Light',
  },
  errorMessage: {
    color: phoneInputErrorTextColor,
    fontFamily: 'Poppins-Regular',
    paddingLeft: 10,
    paddingBottom: 10,
    fontSize: 12,
  },
});

export default PhoneInput;
