export * from './social/socialTypes';
export * from './marketing/marketingTypes';
export * from './insights/insightsTypes';

export type FacebookClientParams = {
  appId: string | undefined;
  appSecret: string | undefined;
  apiVersion: string | undefined;
  marketingApiToken: string | undefined;
  marketingApiId: string | undefined;
  businessManagerId: string | undefined;
  adminSystemUserToken: string | undefined;
  adminSystemUserId: string | undefined;
};
