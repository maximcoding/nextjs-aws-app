import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';

import { useTranslation } from '../../context/TranslationContext';
import { useUserProfile } from '../../context/UserProfileContext';
import Button from '../button/Button';
import FadedScrollView from '../fadedScrollView';
import Subheader from '../subheader/Subheader';
import StoreItem from './SelectStore';

type StoresProps = {
  onPress: () => void;
};

export const Stores = ({ onPress }: StoresProps) => {
  const [selectedId, setSelectedId] = useState<null | string>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { stores, refreshStores } = useUserProfile();
  const { translate } = useTranslation();

  useEffect(() => {
    const refresh = async () => {
      if (!isRefreshing) {
        return;
      }
      await refreshStores();
      setIsRefreshing(false);
    };
    refresh();
  }, [isRefreshing, refreshStores, setIsRefreshing]);

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('selectStore_subheaderTitle')}
        description={translate('selectStore_subheaderDescription')}
      />
      <FadedScrollView
        showTopFade={false}
        showBottomFade={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => setIsRefreshing(true)}
          />
        }
      >
        {stores.map((store, index) => (
          <StoreItem
            key={store.id}
            address={store.address}
            name={store.name ?? `# ${index}`}
            isActive={selectedId === store.id}
            onPress={() =>
              setSelectedId(selectedId === store.id ? null : store.id)
            }
          />
        ))}
      </FadedScrollView>
      <View style={styles.buttonContainer}>
        <Button
          disabled={!selectedId}
          title={translate('selectStore_button')}
          onPress={onPress}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: { backgroundColor: 'white', flex: 1 },
  buttonContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
});
