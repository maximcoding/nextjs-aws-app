import httpClient from '@utils/http-client';
import insightsApi from './insights/insightsApi';
import marketingApi from './marketing/marketingApi';
import socialApi from './social/socialApi';
import { FacebookClientParams } from './types';

export * from './types';

import fixtures from './__fixtures__/';
export { fixtures };

export default (params?: FacebookClientParams) => {
  if (!params) {
    throw new Error('Missing params!');
  }
  const checkParams = () =>
    Boolean(
      params.apiVersion &&
        params.appId &&
        params.appSecret &&
        params.marketingApiId &&
        params.marketingApiToken &&
        params.businessManagerId &&
        params.adminSystemUserToken &&
        params.adminSystemUserId
    );

  return {
    ...socialApi(params, httpClient, checkParams),
    ...marketingApi(params, httpClient, checkParams),
    ...insightsApi(params, httpClient, checkParams),
  };
};
