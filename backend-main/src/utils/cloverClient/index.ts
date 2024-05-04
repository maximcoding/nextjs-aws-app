import httpClient from '@utils/http-client';
import {
  CloverClient,
  CloverClientParams,
  GetAccessTokenResponse,
  GetCustomerResponse,
  GetCustomersResponse,
  GetMerchantResponse,
  GetOrderResponse,
  GetOrdersResponse,
} from './types';

export * from './types';

const API_VERSION = 'v3';

export default ({
  apiUrl,
  appId,
  appSecret,
}: CloverClientParams): CloverClient => {
  if (!apiUrl || !appId || !appSecret) {
    throw new Error('Missing Clover Client params');
  }

  const getAuthHeader = (token: string) => ({
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  return {
    getAccessToken: async (authCode) => {
      if (!authCode) {
        throw new Error('Missing required parameter');
      }

      const callResult = await httpClient.get<GetAccessTokenResponse>(
        `${apiUrl}/oauth/token?client_id=${appId}&client_secret=${appSecret}&code=${authCode}`
      );

      return callResult.data;
    },
    getMerchant: async (merchantId, longLivedAccessToken) => {
      if (!merchantId || !longLivedAccessToken) {
        throw new Error('Missing required parameters');
      }

      const expandFields = ['address', 'properties'].join(',');

      const callResult = await httpClient.get<GetMerchantResponse>(
        `${apiUrl}/${API_VERSION}/merchants/${merchantId}?expand=${expandFields}`,
        getAuthHeader(longLivedAccessToken)
      );

      return callResult.data;
    },
    getCustomers: async (
      merchantId,
      longLivedAccessToken,
      limit = 100,
      offset = 0
    ) => {
      if (!merchantId || !longLivedAccessToken) {
        throw new Error('Missing required parameters');
      }

      const expandFields = ['emailAddresses', 'phoneNumbers'].join(',');

      const callResult = await httpClient.get<GetCustomersResponse>(
        `${apiUrl}/${API_VERSION}/merchants/${merchantId}/customers?expand=${expandFields}&offset=${offset}&limit=${limit}`,
        getAuthHeader(longLivedAccessToken)
      );

      return {
        data: callResult.data,
        limit,
        offset: offset + limit,
      };
    },
    getOrders: async (
      merchantId,
      longLivedAccessToken,
      limit = 100,
      offset = 0
    ) => {
      if (!merchantId || !longLivedAccessToken) {
        throw new Error('Missing required parameters');
      }

      const expandFields = ['customers'].join(',');

      const callResult = await httpClient.get<GetOrdersResponse>(
        `${apiUrl}/${API_VERSION}/merchants/${merchantId}/orders?expand=${expandFields}&offset=${offset}&limit=${limit}`,
        getAuthHeader(longLivedAccessToken)
      );

      return {
        data: callResult.data,
        limit,
        offset: offset + limit,
      };
    },
    getOrder: async (id, merchantId, longLivedAccessToken) => {
      if (!id || !merchantId || !longLivedAccessToken) {
        throw new Error('Missing required parameters');
      }

      const expandFields = ['customers'].join(',');

      const callResult = await httpClient.get<GetOrderResponse>(
        `${apiUrl}/${API_VERSION}/merchants/${merchantId}/orders/${id}?expand=${expandFields}`,
        getAuthHeader(longLivedAccessToken)
      );

      return callResult.data;
    },
    getCustomer: async (id, merchantId, longLivedAccessToken) => {
      if (!id || !merchantId || !longLivedAccessToken) {
        throw new Error('Missing required parameters');
      }

      const expandFields = ['emailAddresses', 'phoneNumbers'].join(',');

      const callResult = await httpClient.get<GetCustomerResponse>(
        `${apiUrl}/${API_VERSION}/merchants/${merchantId}/customers/${id}?expand=${expandFields}`,
        getAuthHeader(longLivedAccessToken)
      );

      return callResult.data;
    },
  };
};
