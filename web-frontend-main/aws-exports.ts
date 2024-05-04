export default {
  aws_project_region: process.env.NEXT_PUBLIC_AWS_PROJECT_REGION,

  aws_cognito_identity_pool_id: process.env.NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID,
  aws_cognito_region: process.env.NEXT_PUBLIC_AWS_COGNITO_REGION,

  aws_user_pools_id: process.env.NEXT_PUBLIC_AWS_USER_POOLS_ID,
  aws_user_pools_web_client_id: process.env.NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID,

  aws_appsync_graphqlEndpoint: process.env.NEXT_PUBLIC_AWS_APPSYNC_GRAPHQL_ENDPOINT,
  aws_appsync_region: process.env.NEXT_PUBLIC_AWS_APPSYNC_REGION,

  oauth: {
    domain: process.env.NEXT_PUBLIC_AWS_OAUTH_DOMAIN_DEV,
    scope: ['phone', 'email', 'profile', 'openid', 'aws.cognito.signin.user.admin'],
    responseType: 'code',
    redirectSignIn: 'https://mx-oauth-facebook.d3slga5jcyi3nq.amplifyapp.com/dashboard/campaigns',
    redirectSignOut: 'https://mx-oauth-facebook.d3slga5jcyi3nq.amplifyapp.com/dashboard/campaigns',
  },
};
