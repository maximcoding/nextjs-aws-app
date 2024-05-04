import { useNavigation } from '@react-navigation/native';
import React from 'react';

import { Stores } from '../../shared/components/selectStores';
import { StoreSettingsStackNavigation } from '../../types/navigation';

const SelectStores = () => {
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const onPress = () => navigate('StoreCreated');

  return <Stores onPress={onPress} />;
};

export default SelectStores;
