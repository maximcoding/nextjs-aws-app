import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import RulrrLogo from '../../../images/rulrr-logo-icon.svg';
import {
  dashboardStoresColor1,
  dashboardStoresColor2,
  dashboardStoresColor3,
  dashboardStoresColor4,
  dashboardStoresColor5,
  dashboardStoresColor6,
  dashboardStoresColorAll,
} from '../../../styles/colors';
import { useUserProfile } from '../../context/UserProfileContext';
import { OptionForFilters as Option } from '../profileRingSelect';

interface StoresFilterProps {
  onStoreChange?: (storeId: string | null) => void;
}

const storesColors = [
  dashboardStoresColor1,
  dashboardStoresColor2,
  dashboardStoresColor3,
  dashboardStoresColor4,
  dashboardStoresColor5,
  dashboardStoresColor6,
];

const StoresFilter = ({ onStoreChange }: StoresFilterProps) => {
  const { stores, selectedStoreId, setSelectedStoreId } = useUserProfile();

  const handleStorePress = useCallback(
    (storeId: string | null) => {
      setSelectedStoreId(storeId);
      if (onStoreChange) {
        onStoreChange(storeId);
      }
    },
    [onStoreChange, setSelectedStoreId]
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.list} horizontal persistentScrollbar>
        {stores.map((store, index) => (
          <Option
            key={store.id}
            isActive={selectedStoreId === store.id}
            color={storesColors[index % 6]}
            name={store?.name || `# ${index + 1}`}
            id={store.id}
            onPress={handleStorePress}
            image={store.avatar || null}
            theme="light"
          />
        ))}
      </ScrollView>
      {stores.length > 1 && (
        <View style={styles.allStores}>
          <Option
            name={'All stores'}
            image={<RulrrLogo width={25} height={25} />}
            color={dashboardStoresColorAll}
            id={null}
            onPress={handleStorePress}
            isActive={selectedStoreId === null}
            theme="light"
          />
        </View>
      )}
    </View>
  );
};

export default StoresFilter;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  list: {
    paddingBottom: 5,
  },
  allStores: {
    marginStart: 20,
  },
  avatar: {
    width: 70,
    alignItems: 'center',
    paddingBottom: 5,
  },
  avatarText: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
  },
});
