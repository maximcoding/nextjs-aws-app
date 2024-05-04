import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import ScreenIndicator from '../../../shared/components/screenIndicator/ScreenIndicator';
import StorePOS from '../../../shared/components/store/storePOS/StorePOS';
import { PosConfig } from '../../../types/api';
import { CreateCampaignStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';

const CreateCampaignStorePOS = () => {
  const onLoad = useCallback(() => {
    analyticsProvider.screenView('CampaignSelectPOSProvider');
  }, []);

  const { navigate } = useNavigation<CreateCampaignStackNavigation>();
  const onManualConnect = useCallback(
    (pos?: string, posImageUrl?: string) =>
      navigate('StoreManualConnection', {
        imageUri: posImageUrl,
        posType: pos,
      }),
    [navigate]
  );
  const onPushEventConnect = (pos: PosConfig, posImageUrl: string) =>
    navigate('StorePushEventConnection', {
      pos,
      imageUri: posImageUrl,
    });

  return (
    <StorePOS
      onLoad={onLoad}
      onManualConnect={onManualConnect}
      onPushEventConnect={onPushEventConnect}
      bottomContent={<ScreenIndicator screens={4} activeScreen={2} />}
      parentScreen="CreateCampaign"
    />
  );
};

export default CreateCampaignStorePOS;
