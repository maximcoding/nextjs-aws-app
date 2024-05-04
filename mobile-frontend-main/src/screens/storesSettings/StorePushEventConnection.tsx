import { useNavigation } from '@react-navigation/native';
import React from 'react';

import { StorePushEventConnection } from '../../shared/components/store/storePushEventConnection';
import { IntegrationType } from '../../types/api';
import {
  CreateStorePushEventConnectionProps,
  StoreSettingsStackNavigation,
} from '../../types/navigation';

const CreateCampaignStoreManualConnection = ({
  route,
}: CreateStorePushEventConnectionProps) => {
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const onDonePress = (pos: IntegrationType) =>
    navigate('SelectStore', { posType: pos });

  return (
    <StorePushEventConnection
      imageUri={route.params.imageUri}
      pos={route.params.pos}
      onDonePress={onDonePress}
    />
  );
};

export default CreateCampaignStoreManualConnection;
