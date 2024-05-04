// we should expand this type by adding new keys: e.g. 'CloverCredentials' | 'FacebookCredentials' | ...
export type SecretName =
  | CloverCredentials
  | SquareCredentials
  | CloverVerificationCode
  | StripeAccess
  | GooglePlacesApiKey
  | MongoDBClusterCredentials
  | HmacSecret
  | FacebookClientSecret
  | XeCredentials;

export type CloverCredentials = 'CloverCredentials';
export type SquareCredentials = 'SquareCredentials';
export type CloverVerificationCode = 'CloverVerificationCode';
export type StripeAccess = 'stripeAccess';
export type GooglePlacesApiKey = 'GooglePlacesApiKey';
export type MongoDBClusterCredentials = 'MongoDBClusterCredentials';
export type HmacSecret = 'HmacSecret';
export type FacebookClientSecret = 'facebook-client-secret';
export type XeCredentials = 'XeCredentials';

export type ParameterName =
  | 'campaign-commitment-options'
  | 'service-fee'
  | 'integrations-callbacks'
  | 'facebook-webhook-verification-token'
  | 'pos-integration-website-redirect-url'
  | 'pos-integration-missing-code-callback'
  | 'zapier-url';
