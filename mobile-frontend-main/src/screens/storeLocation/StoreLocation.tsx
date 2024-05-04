import React, { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import Button from '../../shared/components/button/Button';
import Subheader from '../../shared/components/subheader/Subheader';
import { useTranslation } from '../../shared/context/TranslationContext';
import { appHorizontalPadding } from '../../styles/constants';
import { SquareStoreLocation } from '../../types/api';
import withSafeAreaView from '../../utils/withSafeAreaView';
import LocationDetails from './LocationDetails';
import LocationSelect from './LocationSelect';

interface StoreLocationProps {
  onPress: () => void;
  onSelect: React.Dispatch<React.SetStateAction<string | null>>;
  value: string | null;
  options: Array<SquareStoreLocation> | null;
  isLoading?: boolean;
  isUpdating?: boolean;
}

const StoreLocation = ({
  onPress,
  onSelect,
  value,
  options,
  isLoading,
  isUpdating,
}: StoreLocationProps) => {
  const { translate } = useTranslation();

  const selectedLocation = useMemo(
    () => options?.find((location) => location.id === value) || null,
    [options, value]
  );

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('squareChooseLocation_subheaderTitle')}
        description={translate('squareChooseLocation_subheaderDescription')}
      />

      <View style={styles.container}>
        {isLoading ? (
          <ActivityIndicator size="large" />
        ) : (
          <>
            <LocationSelect
              style={styles.selectSection}
              onSelect={onSelect}
              selectedLocationId={value}
              locations={options}
            />

            <ScrollView>
              <View>
                <LocationDetails
                  storeName={selectedLocation?.name}
                  companyName={selectedLocation?.businessName}
                  address={selectedLocation?.address.address}
                  city={selectedLocation?.address.locality}
                  state={selectedLocation?.address.administrativeDistrict}
                  postalCode={selectedLocation?.address.postalCode}
                  phoneNumber={selectedLocation?.phoneNumber}
                />

                <Button
                  style={styles.button}
                  onPress={onPress}
                  title={translate('continue')}
                  isLoading={isUpdating}
                  disabled={!value}
                />
              </View>
            </ScrollView>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 20,
  },
  selectSection: {
    marginBottom: 20,
  },
  button: {
    marginTop: 15,
  },
});

export default withSafeAreaView(StoreLocation);
