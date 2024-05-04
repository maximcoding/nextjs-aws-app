import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import StoreManualConnection from '../../../shared/components/store/storeManualConnection';
import {
  CreateCampaignStackNavigation,
  StoreManualConnectionProps,
} from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';

const CreateCampaignStoreManualConnection = ({
  route,
}: StoreManualConnectionProps) => {
  const onLoad = useCallback(
    () => analyticsProvider.screenView('CampaignSelectPOSManualConnection'),
    []
  );
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const onStoreCreated = useCallback(
    () => navigate('CampaignAudience'),
    [navigate]
  );
  return (
    <StoreManualConnection
      posType={route.params?.posType}
      imageUri={route.params?.imageUri}
      onLoad={onLoad}
      onStoreCreated={onStoreCreated}
    />
  );
};

export default CreateCampaignStoreManualConnection;
