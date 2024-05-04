import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import StoreManualConnection from '../../shared/components/store/storeManualConnection';
import {
  CreateStoreManualConnectionProps,
  StoreSettingsStackNavigation,
} from '../../types/navigation';

const CreateStoreManualConnection = ({
  route,
}: CreateStoreManualConnectionProps) => {
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const onStoreCreated = useCallback(
    () => navigate('StoreCreated'),
    [navigate]
  );
  return (
    <StoreManualConnection
      posType={route.params?.posType}
      imageUri={route.params?.imageUri}
      onStoreCreated={onStoreCreated}
    />
  );
};

export default CreateStoreManualConnection;
