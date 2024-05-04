interface envProvider {
  awsProjectRegion: string;
  awsCognitoIdentityPoolId: string;
  awsCognitoRegion: string;
  awsUserPoolsId: string;
  awsUserPoolsWebClientId: string;
  awsAppsyncGraphqlEndpoint: string;
  awsAppsyncRegion: string;
  fbPluginAppIdDev: string;
  fbPluginClientTokenDev: string;
  squareClientId: string;
  squareConnectUrl: string;
  apiDomain: string;
  awsPosBucket: string;
  cloverAppId: string;
  cloverConnectUrl: string;
  googleMapsApiKey: string;
}

const envProviderProd: envProvider = {
  awsProjectRegion: process.env.NEXT_PUBLIC_AWS_PROJECT_REGION || '',
  awsCognitoIdentityPoolId: process.env.NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID || '',
  awsCognitoRegion: process.env.NEXT_PUBLIC_AWS_COGNITO_REGION || '',
  awsUserPoolsId: process.env.NEXT_PUBLIC_AWS_USER_POOLS_ID || '',
  awsUserPoolsWebClientId: process.env.NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID || '',
  awsAppsyncGraphqlEndpoint: process.env.NEXT_PUBLIC_AWS_APPSYNC_GRAPHQL_ENDPOINT || '',
  awsAppsyncRegion: process.env.NEXT_PUBLIC_AWS_APPSYNC_REGION || '',
  fbPluginAppIdDev: process.env.NEXT_PUBLIC_FB_PLUGIN_APP_ID || '',
  fbPluginClientTokenDev: process.env.FB_PLUGIN_CLIENT_TOKEN || '',
  squareClientId: process.env.SQUARE_CLIENT_ID || '',
  squareConnectUrl: process.env.SQUARE_CONNECT_URL || '',
  apiDomain: process.env.API_DOMAIN_DEV || '',
  awsPosBucket: process.env.NEXT_PUBLIC_AWS_POS_BUCKET || '',
  cloverAppId: process.env.CLOVER_APP_ID || '',
  cloverConnectUrl: process.env.CLOVER_CONNECT_URL_DEV || '',
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY || '',
};

const envProviderDev: envProvider = {
  awsProjectRegion: process.env.NEXT_PUBLIC_AWS_PROJECT_REGION_DEV || '',
  awsCognitoIdentityPoolId: process.env.NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID_DEV || '',
  awsCognitoRegion: process.env.NEXT_PUBLIC_AWS_COGNITO_REGION_DEV || '',
  awsUserPoolsId: process.env.NEXT_PUBLIC_AWS_USER_POOL_ID_DEV || '',
  awsUserPoolsWebClientId: process.env.NEXT_PUBLIC_AWS_USER_POOL_WEB_CLIENT_ID_DEV || '',
  awsAppsyncGraphqlEndpoint: process.env.NEXT_PUBLIC_AWS_APPSYNC_GRAPHQL_ENDPOINT_DEV || '',
  awsAppsyncRegion: process.env.NEXT_PUBLIC_AWS_APPSYNC_REGION_DEV || '',
  fbPluginAppIdDev: process.env.NEXT_PUBLIC_FB_PLUGIN_APP_ID_DEV || '',
  fbPluginClientTokenDev: process.env.FB_PLUGIN_CLIENT_TOKEN_DEV || '',
  squareClientId: process.env.SQUARE_CLIENT_ID || '',
  squareConnectUrl: process.env.SQUARE_CONNECT_URL || '',
  apiDomain: process.env.API_DOMAIN_DEV || '',
  awsPosBucket: process.env.NEXT_PUBLIC_AWS_POS_BUCKET || '',
  //
  cloverAppId: process.env.CLOVER_APP_ID || '',
  cloverConnectUrl: process.env.CLOVER_CONNECT_URL_DEV || '',
  //
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY || '',
};

let envProviders: envProvider;

if (process.env.NEXT_PUBLIC_APP_ENV === 'production') {
  envProviders = envProviderProd;
} else {
  envProviders = envProviderDev;
}
const exportedEnvProvider = envProviders;

export default exportedEnvProvider;
