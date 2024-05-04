import appsFlyer from 'react-native-appsflyer';

import { AnalyticsProvider } from '../types/analytics';
import envProvider from './envProvider';

let isInitialized = false;

const analyticsProvider: AnalyticsProvider = {
  initAnalytics: async () => {
    if (!envProvider.appsFlyerDevKey || !envProvider.appsFlyerAppId) {
      console.log('Missing appsFlyer env variables. Initialization skipped.');
      return;
    }
    try {
      await appsFlyer.initSdk({
        devKey: envProvider.appsFlyerDevKey,
        appId: envProvider.appsFlyerAppId,
        onInstallConversionDataListener: true,
        onDeepLinkListener: true,
        timeToWaitForATTUserAuthorization: 10,
      });

      isInitialized = true;
    } catch (err) {
      console.log(`Failed to initiate analytics provider. Error: ${err}`);
    }
  },
  screenView: async (screenName: string) => {
    if (!isInitialized) {
      return;
    }
    appsFlyer.logEvent(screenName, {});
  },
  onSignOut: async () => {
    if (!isInitialized) {
      return;
    }
    appsFlyer.stop(true);
  },
  onSignIn: async (userId: string) => {
    if (!isInitialized) {
      return;
    }
    appsFlyer.stop(false);
    appsFlyer.setCustomerUserId(userId);
  },
  onPurchase: async (value: number, currency: string, priceId: string) => {
    if (!isInitialized) {
      return;
    }
    appsFlyer.logEvent('purchase', {
      af_content_id: priceId,
      af_currency: currency,
      af_revenue: value,
    });
  },
};

export default analyticsProvider;
