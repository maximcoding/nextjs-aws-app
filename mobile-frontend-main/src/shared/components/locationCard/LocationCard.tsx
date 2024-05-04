import React, { useCallback } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { locationCardSeparatorBorderColor } from '../../../styles/colors';
import Card from '../card/Card';
import LocationDetail from './LocationDetail';

type LocationDetail = {
  label: string;
  value?: string;
};

interface LocationCardProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  details: Array<LocationDetail>;
}

const LocationCard = ({ children, style, details }: LocationCardProps) => {
  const renderDetails = useCallback(
    () =>
      details.map((detail) => (
        <LocationDetail
          key={detail.label}
          label={detail.label}
          value={detail.value}
        />
      )),
    [details]
  );

  return (
    <Card style={[styles.container, style]}>
      {children ? (
        <>
          {children}
          <View style={styles.separator} />
        </>
      ) : null}
      <View>{renderDetails()}</View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  separator: {
    borderWidth: 1,
    borderColor: locationCardSeparatorBorderColor,
    marginVertical: 20,
  },
});

export default LocationCard;
