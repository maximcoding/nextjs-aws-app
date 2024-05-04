import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import Button from '../../shared/components/button/Button';
import Subheader from '../../shared/components/subheader/Subheader';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import { StoreSettingsStackNavigation } from '../../types/navigation';
import withSafeAreaView from '../../utils/withSafeAreaView';
import EditStoreDrawer from './EditStoreDrawer/EditStoreDrawer';
import ListItem from './ListItem';
import StoresLoader from './StoresLoader';

const StoresSettings = () => {
  const { stores, refreshingStores } = useUserProfile();
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();
  const { translate } = useTranslation();
  const handleCreateStorePress = useCallback(() => {
    navigate('CreateStore');
  }, [navigate]);

  const [showDrawer, setShowDrawer] = useState(false);
  const [editedStoreId, setEditedStoreId] = useState<string | null>(null);

  const onStoreEditPress = useCallback((storeId: string) => {
    setEditedStoreId(storeId);
    setShowDrawer(true);
  }, []);

  const onCloseDrawer = useCallback(() => {
    setShowDrawer(false);
  }, []);

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('storesSettings_subheaderTitle')}
        description={translate('storesSettings_subheaderDescription')}
        textPosition="center"
        theme="light"
      />
      <ScrollView style={styles.list}>
        {refreshingStores ? (
          <StoresLoader />
        ) : (
          stores.map((store, index) => (
            <ListItem
              key={index}
              onEditPress={() => onStoreEditPress(store.id)}
              name={store.name || `# ${index + 1}`}
              address={store.address}
              type={store.type}
            />
          ))
        )}
      </ScrollView>
      <Button
        onPress={handleCreateStorePress}
        title={translate('storesSettings_addNewStore')}
        floating
        style={styles.createButton}
      />
      <EditStoreDrawer
        isOpen={showDrawer}
        storeId={editedStoreId}
        onClose={onCloseDrawer}
      />
    </View>
  );
};

export default withSafeAreaView(StoresSettings);

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  list: { marginBottom: 80, paddingTop: 5 },
  createButton: {
    bottom: 10,
  },
});
