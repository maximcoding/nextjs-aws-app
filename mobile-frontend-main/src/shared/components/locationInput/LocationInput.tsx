import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GooglePlaceData,
  GooglePlaceDetail,
  GooglePlacesAutocomplete,
  GooglePlacesAutocompleteRef,
  PlaceType,
} from 'react-native-google-places-autocomplete';

import {
  inputBorderColor,
  inputFocusBorderColor,
} from '../../../styles/colors';
import { Location } from '../../../types/common';
import envProvider from '../../../utils/envProvider';
import joinLocation from '../../../utils/joinLocation';

interface LocationInputProps {
  onSelect: (data: Location) => void;
  value?: Location | null;
  placeholder: string;
}

const LocationInput = ({
  onSelect,
  value,
  placeholder,
}: LocationInputProps) => {
  const inputRef = useRef<GooglePlacesAutocompleteRef>(null);

  const [borderColor, setBorderColor] = useState<string>(inputBorderColor);

  const handleOnFocus = useCallback(() => {
    setBorderColor(inputFocusBorderColor);
  }, [setBorderColor]);

  const handleOnBlur = useCallback(() => {
    setBorderColor(inputBorderColor);
  }, [setBorderColor]);

  const handleOnSelect = useCallback(
    (data: GooglePlaceData, details: GooglePlaceDetail | null = null) => {
      if (!details?.address_components) {
        return;
      }

      // TODO: Improve getting address parts
      const selectAddressPart = (type: PlaceType) =>
        details.address_components.find((addressComponent) =>
          addressComponent.types.includes(type)
        );

      const selectedCountry = selectAddressPart('country')?.short_name;
      const selectedState = selectAddressPart(
        'administrative_area_level_1'
      )?.short_name;

      const regexForLocality = /(?<=<span class="locality">).*?(?=<\/span>)/;

      const selectedCity =
        selectAddressPart('locality')?.short_name ??
        details.adr_address.match(regexForLocality)?.[0];

      let selectedStreet = selectAddressPart('route')?.short_name;
      const selectedStreetNumber =
        selectAddressPart('street_number')?.short_name;

      if (selectedStreet && selectedStreetNumber) {
        selectedStreet = `${selectedStreet} ${selectedStreetNumber}`;
      }

      onSelect({
        country: selectedCountry,
        state: selectedState,
        city: selectedCity,
        street: selectedStreet,
      });
    },
    [onSelect]
  );

  useEffect(() => {
    if (!value) {
      inputRef.current?.focus();

      return;
    }

    inputRef.current?.setAddressText(joinLocation(value));
  }, [value]);

  return (
    <View style={styles.container}>
      <GooglePlacesAutocomplete
        ref={inputRef}
        placeholder={placeholder}
        query={{ key: envProvider.googlePlacesApiKey, language: 'en' }}
        onPress={handleOnSelect}
        textInputProps={{
          onFocus: handleOnFocus,
          onBlur: handleOnBlur,
        }}
        styles={{
          textInput: { ...styles.input, borderColor },
          description: styles.description,
        }}
        enablePoweredByContainer={false}
        fetchDetails
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  input: {
    height: 50,
    fontFamily: 'Poppins-Light',
    borderWidth: 0.5,
    borderRadius: 10,
  },
  description: {
    fontFamily: 'Poppins-Light',
  },
});

export default LocationInput;
