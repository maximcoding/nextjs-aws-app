import { createURL } from 'expo-linking';

import envProvider from './utils/envProvider';

const awsExports = {
  aws_project_region: envProvider.awsProjectRegion,

  aws_cognito_identity_pool_id: envProvider.awsCognitoIdentityPoolId,
  aws_cognito_region: envProvider.awsCognitoRegion,

  aws_user_pools_id: envProvider.awsUserPoolsId,
  aws_user_pools_web_client_id: envProvider.awsUserPoolsWebClientId,

  aws_appsync_graphqlEndpoint: envProvider.awsAppsyncGraphqlEndpoint,
  aws_appsync_region: envProvider.awsAppsyncRegion,

  oauth: {
    domain: envProvider.awsOAuthDomain,
    scope: [
      'phone',
      'email',
      'profile',
      'openid',
      'aws.cognito.signin.user.admin',
    ],
    responseType: 'code',
    redirectSignIn: createURL('SignIn'),
    redirectSignOut: createURL('SignOut'),
  },
};

export default awsExports;
