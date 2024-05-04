import { useCallback, useMemo, useState } from 'react';

import { AvailablePOSWebhookIntegration, IntegrationType, PosConfig } from '@/src/types/api';
import useApi from '@/src/hooks/useApi';
import envProvider from '@/src/utils/envProvider';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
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

export interface AvailablePOSItem extends PosConfig {
  name: string;
  image: string;
  slugName: string;
  onPress: () => void;
}

export type ParentScreen = '/connectPOS';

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
  posType: AvailablePOSWebhookIntegration.Clover | AvailablePOSWebhookIntegration.Square
) => {
  // @ts-ignore
  const isCreateCampaign = parentScreen === 'CreateCampaign';
  const mainNavigator = isCreateCampaign ? 'CreateCampaign' : 'StoresSettings';
  return {
    success: `rulrr://${mainNavigator}/${isCreateCampaign ? 'CampaignAudience' : 'StoreCreated'}`,
    error: `rulrr://${mainNavigator}/${isCreateCampaign ? 'StorePOS' : 'CreateStore'}`,
    chooseLocation:
      posType === AvailablePOSWebhookIntegration.Square
        ? `rulrr://${mainNavigator}/SquareStoreLocation`
        : null,
  };
};

const useStorePOS = ({ onManualConnect, onPushEventConnect, parentScreen }: UseStorePOSParams) => {
  const { selectedGroup, posConfig, isUserProfileLoaded } = useUserProfileContext();
  const api = useApi();
  const [isConnectingPOS, setIsConnectingPOS] = useState<boolean>(false);
  const [error, setError] = useState<Error | null | unknown>(null);
  const handleSquareConnection = useCallback(async () => {
    try {
      setError(null);
      if (!selectedGroup?.id || !parentScreen) {
        return;
      }
      setIsConnectingPOS(true);
      const callbacks = getCallbacks(parentScreen, AvailablePOSWebhookIntegration.Square);

      const squareCsrpCode = await api.getCsrpCode(selectedGroup.id);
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
      // await openURL(squareConnectUrl);
    } catch (err) {
      setError(err);
    }
  }, [selectedGroup?.id, parentScreen, api]);

  const handleCloverConnection = useCallback(async () => {
    try {
      setError(null);
      if (!selectedGroup?.id || !parentScreen) {
        // TODO: Add error handling
        return;
      }

      setIsConnectingPOS(true);
      const callbacks = getCallbacks(parentScreen, AvailablePOSWebhookIntegration.Square);

      const csrpCode = await api.getCsrpCode(selectedGroup.id);

      const state = encodeURIComponent(JSON.stringify({ code: csrpCode, callbacks }));

      if (!csrpCode) {
        setIsConnectingPOS(false);
        return;
      }

      setIsConnectingPOS(false);

      const cloverConnectUrl = `${CLOVER_CONNECT_URL}?client_id=${CLOVER_APP_ID}&redirect_uri=${CLOVER_REDIRECT_URI}&state=${state}`;
      // await openURL(cloverConnectUrl);
    } catch (err) {
      setError(err);
    }
  }, [selectedGroup?.id, parentScreen, api]);

  const supportedWebhooksOnPress = useMemo(
    () => ({
      [WEBHOOK_INTEGRATIONS.SQUARE]: handleSquareConnection,
      [WEBHOOK_INTEGRATIONS.CLOVER]: handleCloverConnection,
    }),
    [handleSquareConnection, handleCloverConnection]
  );

  const cloverConfig = posConfig.find((config) => config.key === WEBHOOK_INTEGRATIONS.CLOVER);

  const availablePOSList: AvailablePOSItem[] = useMemo(
    () =>
      envProvider &&
      posConfig.map((config) => {
        const image = `https://${envProvider.awsPosBucket}/${config.icon}`;
        let onPress;
        if (
          config.integrationType === IntegrationType.Webhook &&
          Object.values(WEBHOOK_INTEGRATIONS).includes(config.key)
        ) {
          onPress = supportedWebhooksOnPress[config.key];
        } else if (config.integrationType === IntegrationType.PushEvent) {
          onPress = () => onPushEventConnect(config, image);
        } else {
          onPress = () => onManualConnect(config.key, image);
        }
        return {
          image,
          slugName: config.name,
          ...config,
          onPress,
        };
      }),
    [posConfig, supportedWebhooksOnPress, onPushEventConnect, onManualConnect]
  );

  return {
    availablePOSList,
    isConnectingPOS,
    isUserProfileLoaded,
    apiError: error,
    posConfig,
    handleCloverConnection,
    isCloverPresent: Boolean(cloverConfig),
    cloverIconUrl: cloverConfig ? `https://${envProvider.awsPosBucket}/${cloverConfig.icon}` : null,
  };
};

export default useStorePOS;
