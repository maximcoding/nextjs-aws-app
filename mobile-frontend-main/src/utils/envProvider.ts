interface envProvider {
  stripePublishableKey: string;
  awsProjectRegion: string;
  awsCognitoIdentityPoolId: string;
  awsCognitoRegion: string;
  awsUserPoolsId: string;
  awsUserPoolsWebClientId: string;
  awsAppsyncGraphqlEndpoint: string;
  awsAppsyncRegion: string;
  awsOAuthDomain: string;
  squareClientId: string;
  squareConnectUrl: string;
  apiDomain: string;
  googlePlacesApiKey: string;
  cloverConnectUrl: string;
  cloverAppId: string;
  appsFlyerDevKey: string;
  appsFlyerAppId: string;
  awsPosBucket: string;
  intercomIosVerificationKey: string;
  intercomAndroidVerificationKey: string;
  isIntercomProvided: boolean;
}

const envProviderProd: envProvider = {
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
  awsProjectRegion: process.env.AWS_PROJECT_REGION || '',
  awsCognitoIdentityPoolId: process.env.AWS_COGNITO_IDENTITY_POOL_ID || '',
  awsCognitoRegion: process.env.AWS_COGNITO_REGION || '',
  awsUserPoolsId: process.env.AWS_USER_POOLS_ID || '',
  awsUserPoolsWebClientId: process.env.AWS_USER_POOLS_WEB_CLIENT_ID || '',
  awsAppsyncGraphqlEndpoint: process.env.AWS_APPSYNC_GRAPHQL_ENDPOINT || '',
  awsAppsyncRegion: process.env.AWS_APPSYNC_REGION || '',
  awsOAuthDomain: process.env.AWS_OAUTH_DOMAIN || '',
  squareClientId: process.env.SQUARE_CLIENT_ID || '',
  squareConnectUrl: process.env.SQUARE_CONNECT_URL || '',
  apiDomain: process.env.API_DOMAIN || '',
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY || '',
  cloverConnectUrl: process.env.CLOVER_CONNECT_URL || '',
  cloverAppId: process.env.CLOVER_APP_ID || '',
  appsFlyerDevKey: process.env.APPS_FLYER_DEV_KEY || '',
  appsFlyerAppId: process.env.APPS_FLYER_APP_ID || '',
  awsPosBucket: process.env.AWS_POS_BUCKET || '',
  intercomIosVerificationKey: process.env.INTERCOM_IOS_VERIFICATION_KEY || '',
  intercomAndroidVerificationKey:
    process.env.INTERCOM_ANDROID_VERIFICATION_KEY || '',
  isIntercomProvided: !!(
    process.env.INTERCOM_IOS_API_KEY &&
    process.env.INTERCOM_ANDROID_API_KEY &&
    process.env.INTERCOM_APP_ID
  ),
};

const envProviderDev: envProvider = {
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY_DEV || '',
  awsProjectRegion: process.env.AWS_PROJECT_REGION_DEV || '',
  awsCognitoIdentityPoolId: process.env.AWS_COGNITO_IDENTITY_POOL_ID_DEV || '',
  awsCognitoRegion: process.env.AWS_COGNITO_REGION_DEV || '',
  awsUserPoolsId: process.env.AWS_USER_POOLS_ID_DEV || '',
  awsUserPoolsWebClientId: process.env.AWS_USER_POOLS_WEB_CLIENT_ID_DEV || '',
  awsAppsyncGraphqlEndpoint: process.env.AWS_APPSYNC_GRAPHQL_ENDPOINT_DEV || '',
  awsAppsyncRegion: process.env.AWS_APPSYNC_REGION_DEV || '',
  awsOAuthDomain: process.env.AWS_OAUTH_DOMAIN_DEV || '',
  squareClientId: process.env.SQUARE_CLIENT_ID_DEV || '',
  squareConnectUrl: process.env.SQUARE_CONNECT_URL_DEV || '',
  apiDomain: process.env.API_DOMAIN_DEV || '',
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY_DEV || '',
  cloverConnectUrl: process.env.CLOVER_CONNECT_URL_DEV || '',
  cloverAppId: process.env.CLOVER_APP_ID_DEV || '',
  appsFlyerDevKey: process.env.APPS_FLYER_DEV_KEY_DEV || '',
  appsFlyerAppId: process.env.APPS_FLYER_APP_ID_DEV || '',
  awsPosBucket: process.env.AWS_POS_BUCKET_DEV || '',
  intercomIosVerificationKey: process.env.INTERCOM_IOS_VERIFICATION_KEY || '',
  intercomAndroidVerificationKey:
    process.env.INTERCOM_ANDROID_VERIFICATION_KEY || '',
  isIntercomProvided: !!(
    process.env.INTERCOM_IOS_API_KEY &&
    process.env.INTERCOM_ANDROID_API_KEY &&
    process.env.INTERCOM_APP_ID
  ),
};

let exportedEnvProvider: envProvider;

if (process.env.APP_ENV === 'production') {
  exportedEnvProvider = envProviderProd;
} else {
  exportedEnvProvider = envProviderDev;
}

export default exportedEnvProvider;
