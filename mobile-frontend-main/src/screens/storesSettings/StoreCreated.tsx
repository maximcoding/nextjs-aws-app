import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import CheckMark from '../../images/tick-mark-icon.svg';
import Button from '../../shared/components/button/Button';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import { storesSettingsSkipTextColor } from '../../styles/colors';
import {
  RootStackNavigation,
  StoreCreatedProps,
  StoreSettingsStackNavigation,
} from '../../types/navigation';
import withSafeAreaView from '../../utils/withSafeAreaView';

const StoreCreated = ({ route }: StoreCreatedProps) => {
  const { navigate: rootNavigate } = useNavigation<RootStackNavigation>();
  const { navigate: navigate } = useNavigation<StoreSettingsStackNavigation>();

  const { translate } = useTranslation();

  const { setSelectedStoreId, refreshStores } = useUserProfile();

  useEffect(() => {
    const refetchStores = async () => {
      await refreshStores();
      if (route.params?.storeId) {
        setSelectedStoreId(route.params.storeId);
      }
    };
    refetchStores();
  }, [route, setSelectedStoreId, refreshStores]);

  const goToCreateCampaign = useCallback(
    () => rootNavigate('CreateCampaign'),
    [rootNavigate]
  );

  const goToStoresSettings = useCallback(
    () => navigate('StoresSettingsMain'),
    [navigate]
  );

  return (
    <View style={styles.container}>
      <CheckMark width={174} height={174} />
      <Text style={styles.text}>
        {translate('storesSettings_storeCreated_created')}
      </Text>
      <Button
        style={styles.button}
        onPress={goToCreateCampaign}
        title={translate('storesSettings_storeCreated_launchCampaign')}
      />
      <Pressable onPress={goToStoresSettings}>
        <Text style={styles.skipText}>
          {translate('storesSettings_storeCreated_doItLater')}
        </Text>
      </Pressable>
    </View>
  );
};

export default withSafeAreaView(StoreCreated);

const styles = StyleSheet.create({
  container: {
    marginTop: 185,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 27,
    fontSize: 25,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  button: {
    marginTop: 27,
    paddingHorizontal: 26,
    fontFamily: 'Poppins-Regular',
  },
  skipText: {
    marginTop: 27,
    fontSize: 16,
    textDecorationLine: 'underline',
    color: storesSettingsSkipTextColor,
    fontFamily: 'Poppins-Regular',
  },
});
