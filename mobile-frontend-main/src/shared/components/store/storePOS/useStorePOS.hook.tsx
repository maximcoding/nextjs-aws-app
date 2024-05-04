import { openURL } from 'expo-linking';
import React, { useCallback, useMemo, useState } from 'react';
import { Image } from 'react-native';

import { IntegrationType, PosConfig } from '../../../../types/api';
import { AvailablePOSWebhookIntegration } from '../../../../types/pos';
import api from '../../../../utils/api/api';
import envProvider from '../../../../utils/envProvider';
import { useUserProfile } from '../../../context/UserProfileContext';
import {
  CLOVER_APP_ID,
  CLOVER_CONNECT_URL,
  CLOVER_REDIRECT_URI,
  SQUARE_APP_ID,
  SQUARE_CONNECT_URL,
  SQUARE_REDIRECT_URI,
  SQUARE_SCOPE,
  WEBHOOK_INTEGRATIONS,
} from './constants';

export type AvailablePOSItem = {
  name: string;
  image: React.ReactNode;
  onPress: () => void;
};

export type ParentScreen = 'CreateCampaign' | 'CreateStore';

interface UseStorePOSParams {
  onManualConnect: (posType: string, posImageUrl?: string) => void;
  onPushEventConnect: (pos: PosConfig, posImageUrl: string) => void;
  parentScreen: ParentScreen;
}

/*
  Possible callbacks:
    rulrr://CreateCampaign/StorePOS
    rulrr://CreateCampaign/CampaignAudience
    rulrr://CreateCampaign/SquareStoreLocation
    rulrr://StoresSettings/CreateStore
    rulrr://StoresSettings/StoreCreated
    rulrr://StoresSettings/SquareStoreLocation
*/

const getCallbacks = (
  parentScreen: ParentScreen,
  posType:
    | AvailablePOSWebhookIntegration.Clover
    | AvailablePOSWebhookIntegration.Square
) => {
  const isCreateCampaign = parentScreen === 'CreateCampaign';
  const mainNavigator = isCreateCampaign ? 'CreateCampaign' : 'StoresSettings';
  return {
    success: `rulrr://${mainNavigator}/${
      isCreateCampaign ? 'CampaignAudience' : 'StoreCreated'
    }`,
    error: `rulrr://${mainNavigator}/${
      isCreateCampaign ? 'StorePOS' : 'CreateStore'
    }`,
    chooseLocation:
      posType === AvailablePOSWebhookIntegration.Square
        ? `rulrr://${mainNavigator}/SquareStoreLocation`
        : null,
  };
};

const useStorePOS = ({
  onManualConnect,
  onPushEventConnect,
  parentScreen,
}: UseStorePOSParams) => {
  const { selectedGroupId, posConfig, isLoading } = useUserProfile();

  const [isConnectingPOS, setIsConnectingPOS] = useState<boolean>(false);
  const [error, setError] = useState<Error | null | unknown>(null);

  const handleSquareConnection = useCallback(async () => {
    try {
      setError(null);
      if (!selectedGroupId || !parentScreen) {
        return;
      }

      setIsConnectingPOS(true);
      const callbacks = getCallbacks(
        parentScreen,
        AvailablePOSWebhookIntegration.Square
      );

      const squareCsrpCode = await api.getCsrpCode(selectedGroupId);

      if (!squareCsrpCode) {
        setIsConnectingPOS(false);
        return;
      }

      const state = encodeURIComponent(
        JSON.stringify({
          code: squareCsrpCode,
          callbacks,
        })
      );

      setIsConnectingPOS(false);
      const squareConnectUrl = `${SQUARE_CONNECT_URL}?client_id=${SQUARE_APP_ID}&scope=${SQUARE_SCOPE}&session=false&state=${state}&redirect_url=${SQUARE_REDIRECT_URI}`;
      await openURL(squareConnectUrl);
    } catch (err) {
      setError(err);
    }
  }, [selectedGroupId, parentScreen]);

  const handleCloverConnection = useCallback(async () => {
    try {
      setError(null);
      if (!selectedGroupId || !parentScreen) {
        // TODO: Add error handling
        return;
      }

      setIsConnectingPOS(true);
      const callbacks = getCallbacks(
        parentScreen,
        AvailablePOSWebhookIntegration.Square
      );

      const csrpCode = await api.getCsrpCode(selectedGroupId);

      const state = encodeURIComponent(
        JSON.stringify({
          code: csrpCode,
          callbacks,
        })
      );

      if (!csrpCode) {
        setIsConnectingPOS(false);
        return;
      }

      setIsConnectingPOS(false);

      const cloverConnectUrl = `${CLOVER_CONNECT_URL}?client_id=${CLOVER_APP_ID}&redirect_uri=${CLOVER_REDIRECT_URI}&state=${state}`;
      await openURL(cloverConnectUrl);
    } catch (err) {
      setError(err);
    }
  }, [selectedGroupId, parentScreen]);

  const supportedWebhooksOnPress = useMemo(
    () => ({
      [WEBHOOK_INTEGRATIONS.SQUARE]: handleSquareConnection,
      [WEBHOOK_INTEGRATIONS.CLOVER]: handleCloverConnection,
    }),
    [handleSquareConnection, handleCloverConnection]
  );

  const cloverConfig = posConfig.find(
    (config) => config.key === WEBHOOK_INTEGRATIONS.CLOVER
  );

  const availablePOSList: AvailablePOSItem[] = useMemo(
    () =>
      posConfig.map((config) => {
        const imageUrl = `https://${envProvider.awsPosBucket}/${config.icon}`;

        let onPress;
        if (
          config.integrationType === IntegrationType.Webhook &&
          Object.values(WEBHOOK_INTEGRATIONS).includes(config.key)
        ) {
          onPress = supportedWebhooksOnPress[config.key];
        } else if (config.integrationType === IntegrationType.PushEvent) {
          onPress = () => onPushEventConnect(config, imageUrl);
        } else {
          /*
            For now redirect to manual connection in case of:
            - manual integration type
            - missing mobile configuration for webhook integration
           */
          onPress = () => onManualConnect(config.key, imageUrl);
        }

        return {
          image: (
            <Image
              source={{ uri: imageUrl }}
              style={{ width: 50, height: 50 }}
            />
          ),
          name: config.name,
          onPress,
        };
      }),
    [posConfig, onManualConnect, supportedWebhooksOnPress, onPushEventConnect]
  );

  return {
    availablePOSList,
    isConnectingPOS,
    isLoading,
    apiError: error,
    posConfig,
    handleCloverConnection,
    isCloverPresent: Boolean(cloverConfig),
    cloverIconUrl: cloverConfig
      ? `https://${envProvider.awsPosBucket}/${cloverConfig.icon}`
      : null,
  };
};

export default useStorePOS;
