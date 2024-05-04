import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import StorePOS from '../../shared/components/store/storePOS/StorePOS';
import { PosConfig } from '../../types/api';
import {
  CreateStoreProps,
  StoreSettingsStackNavigation,
} from '../../types/navigation';

const CreateStorePOS = ({ route }: CreateStoreProps) => {
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const onManualConnect = useCallback(
    (pos?: string, imageUrl?: string) =>
      navigate('StoreManualConnection', { posType: pos, imageUri: imageUrl }),
    [navigate]
  );

  const onPushEventConnect = (pos: PosConfig, posImageUrl: string) =>
    navigate('StorePushEventConnection', {
      pos,
      imageUri: posImageUrl,
    });

  return (
    <StorePOS
      onManualConnect={onManualConnect}
      onPushEventConnect={onPushEventConnect}
      parentScreen="CreateStore"
      finishCloverIntegration={route.params?.finishClover === 'true'}
    />
  );
};

export default CreateStorePOS;
