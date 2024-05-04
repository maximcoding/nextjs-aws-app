import React, { useMemo, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

import {
  appTextColor,
  squareChooseLocationSelectBorderColor,
} from '../../styles/colors';
import { SocialPage } from '../../types/api';

interface LocationSelectProps {
  onSelect: React.Dispatch<React.SetStateAction<string | null>>;
  selectedLocationId: string | null;
  socialPages: Array<SocialPage> | null;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const LocationSelect = ({
  onSelect,
  selectedLocationId,
  socialPages,
  loading,
  style,
}: LocationSelectProps) => {
  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(false);

  const pickerOptions = useMemo(
    () =>
      socialPages?.map((socialPage) => ({
        value: socialPage.pageId,
        label: `${socialPage.pageName}`,
      })) || [],
    [socialPages]
  );

  return (
    <View style={[styles.main, style]}>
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
        listMode="SCROLLVIEW"
        scrollViewProps={{
          nestedScrollEnabled: true,
        }}
        autoScroll
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    zIndex: 1,
  },

  select: {
    borderRadius: 15,
    borderColor: squareChooseLocationSelectBorderColor,
    borderWidth: 1,
    position: 'relative',
    top: 0,
  },
  selectText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: appTextColor,
  },
});

export default LocationSelect;
