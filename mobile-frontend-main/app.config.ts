import 'dotenv/config';

import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const defaults = {
    slug: 'rulrrmobilefrontend',
    name: 'Rulrr',
  };

  const plugins = config.plugins || [];

  const fbPluginDefaultConfig = {
    displayName: 'Rulrr, Inc.',
    advertiserIDCollectionEnabled: true,
    autoLogAppEventsEnabled: true,
    isAutoInitEnabled: true,
    iosUserTrackingPermission:
      'This identifier will be used to deliver personalized ads to you.',
  };
  if (process.env.APP_ENV === 'production') {
    return {
      ...config,
      slug: config.slug || defaults.slug,
      name: config.name || defaults.name,
      plugins: [
        ...plugins,
        [
          'react-native-fbsdk-next',
          {
            ...fbPluginDefaultConfig,
            appID: process.env.FB_PLUGIN_APP_ID || '-',
            clientToken: process.env.FB_PLUGIN_CLIENT_TOKEN || '-',
          },
        ],
        [
          'config-plugin-react-native-intercom',
          {
            iosApiKey: process.env.INTERCOM_IOS_API_KEY || '-',
            androidApiKey: process.env.INTERCOM_ANDROID_API_KEY || '-',
            appId: process.env.INTERCOM_APP_ID || '-',
          },
        ],
      ],
    };
  }
  return {
    ...config,
    slug: config.slug || defaults.slug,
    name: `${config.name || defaults.name} (Dev)`,
    plugins: [
      ...plugins,
      [
        'react-native-fbsdk-next',
        {
          ...fbPluginDefaultConfig,
          appID: process.env.FB_PLUGIN_APP_ID_DEV || '-',
          clientToken: process.env.FB_PLUGIN_CLIENT_TOKEN_DEV || '-',
        },
      ],
      [
        'config-plugin-react-native-intercom',
        {
          iosApiKey: process.env.INTERCOM_IOS_API_KEY || '-',
          androidApiKey: process.env.INTERCOM_ANDROID_API_KEY || '-',
          appId: process.env.INTERCOM_APP_ID || '-',
        },
      ],
    ],
  };
};
