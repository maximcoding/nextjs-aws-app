import { Client, Environment } from 'square';
import { ObtainTokenGrantType } from './enums';
import {
  GetTokenParams,
  GetTokenResult,
  GetMerchantParams,
  GetMerchantResult,
  GetLocationsParams,
  GetLocationsResult,
  GetCustomersParams,
  GetCustomersResult,
  GetOrdersParams,
  GetOrdersResult,
  GetOrderParams,
  GetOrderResult,
  GetCustomerParams,
  GetCustomerResult,
  GetLocationParams,
  GetLocationResult,
  RefreshTokenParams,
  SquareClientProps,
} from './types';

export * from './types';
export * from './getSquareClient';

export default (params: SquareClientProps) => {
  if (!params.clientSecret || !params.clientId || !params.accessToken) {
    throw new Error('SquareClient: Missing parameters');
  }

  const { clientId, clientSecret, squareEnv, accessToken } = params;
  const client = new Client({
    accessToken: accessToken,
    environment:
      squareEnv === Environment.Production
        ? Environment.Production
        : Environment.Sandbox,
  });

  const getToken = async (params: GetTokenParams): Promise<GetTokenResult> => {
    const { result } = await client.oAuthApi.obtainToken({
      clientId,
      clientSecret,
      code: params.shortLivedToken,
      grantType: ObtainTokenGrantType.Authorization,
    });
    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      results: result,
    };
  };

  const refreshToken = async (
    params: RefreshTokenParams
  ): Promise<GetTokenResult> => {
    const { result } = await client.oAuthApi.obtainToken({
      clientId,
      clientSecret,
      refreshToken: params.refreshToken,
      grantType: ObtainTokenGrantType.Refresh,
    });

    if (result.errors && result.errors.length > 0) {
      return { errors: result.errors };
    }

    return {
      results: result,
    };
  };

  const getMerchant = async (
    params: GetMerchantParams
  ): Promise<GetMerchantResult> => {
    const { result } = await client
      .withConfiguration({
        accessToken: params.customerAccessToken,
      })
      .merchantsApi.retrieveMerchant(params.merchantId);

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      merchant: result.merchant,
    };
  };

  const getLocations = async (
    params: GetLocationsParams
  ): Promise<GetLocationsResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .locationsApi.listLocations();

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      locations: (result.locations || []).filter(
        (location) => location.status === 'ACTIVE'
      ),
    };
  };

  const getCustomer = async (
    params: GetCustomerParams
  ): Promise<GetCustomerResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .customersApi.retrieveCustomer(params.customerId);

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      customer: result.customer,
    };
  };

  const getCustomers = async (
    params: GetCustomersParams
  ): Promise<GetCustomersResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .customersApi.listCustomers(params.cursor, params.limit);

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      customers: result.customers || [],
      cursor: result.cursor,
    };
  };

  const getOrder = async (params: GetOrderParams): Promise<GetOrderResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .ordersApi.retrieveOrder(params.remoteOrderId);

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      order: result.order,
    };
  };

  const getOrders = async (
    params: GetOrdersParams
  ): Promise<GetOrdersResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .ordersApi.searchOrders({
        limit: params.limit,
        cursor: params.cursor,
        locationIds: [params.locationId],
        query: {
          sort: {
            sortField: 'CREATED_AT',
            sortOrder: 'DESC',
          },
        },
      });

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      orders: result.orders || [],
      cursor: result.cursor,
    };
  };

  const getLocation = async (
    params: GetLocationParams
  ): Promise<GetLocationResult> => {
    const { result } = await client
      .withConfiguration({ accessToken: params.customerAccessToken })
      .locationsApi.retrieveLocation(params.locationId);

    if (result.errors && result.errors.length > 0) {
      return {
        errors: result.errors,
      };
    }

    return {
      location: result.location,
    };
  };

  return {
    getToken,
    refreshToken,
    getMerchant,
    getLocations,
    getCustomer,
    getCustomers,
    getOrder,
    getOrders,
    getLocation,
  };
};
