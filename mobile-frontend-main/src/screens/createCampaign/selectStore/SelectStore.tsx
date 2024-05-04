import { useNavigation } from '@react-navigation/native';
import React from 'react';

import { Stores } from '../../../shared/components/selectStores';
import { CreateCampaignStackNavigation } from '../../../types/navigation';

const SelectStore = () => {
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const onPress = () => navigate('PageContent');

  return <Stores onPress={onPress} />;
};

export default SelectStore;
