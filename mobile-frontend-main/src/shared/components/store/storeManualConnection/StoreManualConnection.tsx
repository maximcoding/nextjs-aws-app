import React, { useCallback, useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  errorTextColor,
  storeSettingsDescriptionTextColor,
} from '../../../../styles/colors';
import { appHorizontalPadding } from '../../../../styles/constants';
import { Store } from '../../../../types/api';
import withSafeAreaView from '../../../../utils/withSafeAreaView';
import { useTranslation } from '../../../context/TranslationContext';
import useApi from '../../../hooks/useApi.hook';
import Button, { ButtonType } from '../../button/Button';
import ChooseLocationModal from '../../chooseLocationModal';
import Input from '../../input/Input';
import IntegrationProfiles from '../../integrationProfiles/IntegrationProfiles';
import LocationCard from '../../locationCard';
import Subheader from '../../subheader/Subheader';
import useStoreManualConnection from './useStoreManualConnection';

interface StoreManualConnectionProps {
  imageUri?: string;
  posType?: string;
  onLoad?: () => void;
  onStoreCreated: (store: Store) => void;
}

const StoreManualConnection = ({
  imageUri,
  posType,
  onLoad,
  onStoreCreated,
}: StoreManualConnectionProps) => {
  const { translate } = useTranslation();
  const { error: apiError } = useApi();

  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const showModal = useCallback(() => setIsModalVisible(true), []);
  const closeModal = useCallback(() => setIsModalVisible(false), []);

  const {
    posImageSource,
    connectStore,
    formControl,
    formErrors,
    isFormValid,
    isLocationValid,
    setLocation,
    location,
    locationDetails,
    locationError,
    isLoading,
    posDescription,
  } = useStoreManualConnection({
    imageUri: imageUri,
    posType: posType,
    onStoreCreated,
  });

  useEffect(() => {
    if (onLoad) {
      onLoad();
    }
  }, [onLoad]);

  return (
    <View style={[styles.main, isModalVisible ? styles.mainWithOpacity : null]}>
      <Subheader
        style={styles.subheader}
        title={translate('storeManualConnection_subheaderTitle')}
        description={translate('storeManualConnection_subheaderDescription')}
      />

      <ScrollView>
        <Pressable style={styles.container} onPress={Keyboard.dismiss}>
          {posImageSource && (
            <IntegrationProfiles
              leftImageSource={posImageSource}
              rightImageSource={require('../../../../../assets/icon.png')}
            />
          )}

          <Text style={styles.description}>
            {posDescription || translate('storeManualConnection_description')}
          </Text>

          {apiError.addStore && (
            <Text style={styles.error}>{translate(apiError.addStore)}</Text>
          )}

          <Controller
            control={formControl}
            name="storeName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                onChange={onChange}
                value={value}
                onBlur={onBlur}
                placeholder={translate(
                  'storeManualConnection_storeNamePlaceholder'
                )}
                error={formErrors.storeName?.message}
                disabled={isLoading}
                showEndEditingMark
              />
            )}
          />

          <Controller
            control={formControl}
            name="storeType"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                onChange={onChange}
                value={value}
                onBlur={onBlur}
                placeholder={translate(
                  'storeManualConnection_storeTypePlaceholder'
                )}
                error={formErrors.storeType?.message}
                disabled={isLoading}
                showEndEditingMark
              />
            )}
          />

          <LocationCard style={styles.locationCard} details={locationDetails}>
            <>
              <Button
                onPress={showModal}
                title={translate('storeManualConnection_selectLocation')}
                type={ButtonType.Secondary}
                disabled={isLoading}
              />
              {locationError && (
                <Text style={[styles.error, styles.locationError]}>
                  {translate(locationError)}
                </Text>
              )}
            </>
          </LocationCard>
        </Pressable>
      </ScrollView>

      <Button
        style={styles.button}
        onPress={connectStore()}
        title={translate('continue')}
        isLoading={isLoading}
        disabled={!isFormValid || !isLocationValid}
      />

      <ChooseLocationModal
        visible={isModalVisible}
        close={closeModal}
        onSelect={setLocation}
        value={location}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    marginBottom: 10,
  },
  mainWithOpacity: { opacity: 0.4 },
  subheader: {
    height: 80,
    paddingTop: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
    paddingVertical: 10,
  },
  description: {
    textAlign: 'center',
    fontSize: 12,
    color: storeSettingsDescriptionTextColor,
    paddingVertical: 20,
    fontFamily: 'Poppins-Light',
  },
  button: {
    marginHorizontal: appHorizontalPadding,
    marginTop: 10,
  },
  error: {
    fontSize: 12,
    paddingBottom: 20,
    fontFamily: 'Poppins-Regular',
    color: errorTextColor,
    textAlign: 'center',
  },
  locationCard: {
    marginTop: 20,
    paddingVertical: 20,
  },
  locationError: {
    paddingTop: 10,
    paddingBottom: 0,
  },
});

export default withSafeAreaView(StoreManualConnection);
