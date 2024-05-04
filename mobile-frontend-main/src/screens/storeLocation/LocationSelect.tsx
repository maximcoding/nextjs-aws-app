import React, { useMemo, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

import SectionHeader from '../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  appTextColor,
  squareChooseLocationSelectBorderColor,
} from '../../styles/colors';
import { SquareStoreLocation } from '../../types/api';

interface LocationSelectProps {
  onSelect: React.Dispatch<React.SetStateAction<string | null>>;
  selectedLocationId: string | null;
  locations: Array<SquareStoreLocation> | null;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const LocationSelect = ({
  onSelect,
  selectedLocationId,
  locations,
  loading,
  style,
}: LocationSelectProps) => {
  const { translate } = useTranslation();

  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(false);

  const pickerOptions = useMemo(
    () =>
      locations?.map((location) => ({
        value: location.id,
        label: `${location.address.address}, ${location.address.locality}, ${location.address.postalCode}`,
      })) || [],
    [locations]
  );

  return (
    <View style={[styles.main, style]}>
      <SectionHeader
        style={styles.header}
        title={translate('squareChooseLocation_selectHeader')}
        tooltipMessage="Test"
      />

      <DropDownPicker
        setValue={onSelect}
        value={selectedLocationId}
        items={pickerOptions}
        open={isPickerOpen}
        setOpen={setIsPickerOpen}
        loading={loading}
        style={styles.select}
        textStyle={styles.selectText}
        dropDownContainerStyle={styles.select}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    zIndex: 4,
  },
  header: {
    marginBottom: 20,
  },
  select: {
    borderRadius: 15,
    borderColor: squareChooseLocationSelectBorderColor,
    borderWidth: 1,
  },
  selectText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: appTextColor,
  },
});

export default LocationSelect;
