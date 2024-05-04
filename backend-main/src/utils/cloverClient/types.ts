export interface CloverClientParams {
  apiUrl: string;
  appId: string;
  appSecret: string;
}

export type GetAccessTokenResponse = {
  access_token: string;
};

export type GetMerchantResponse = {
  id: string;
  name: string;
  address?: {
    address1?: string;
    address2?: string;
    address3?: string;
    city?: string;
    country?: string;
    state?: string;
    zip?: string;
  };
  properties?: {
    defaultCurrency?: string;
  };
};

export type CloverCustomer = {
  id: string;
  firstName: string;
  lastName: string;
  emailAddresses: {
    elements: Array<{
      emailAddress: string;
      primaryEmail?: boolean;
    }>;
  };
  phoneNumbers: {
    elements: Array<{
      phoneNumber: string;
    }>;
  };
};

export type GetCustomersResponse = {
  elements: Array<CloverCustomer>;
};

export type CloverOrder = {
  id: string;
  currency?: string;
  customers?: {
    elements: Array<{
      id: string;
    }>;
  };
  total?: number;
  createdTime?: number;
};

export type GetOrdersResponse = {
  elements: Array<CloverOrder>;
};

export type GetOrderResponse = CloverOrder;

export type GetCustomerResponse = CloverCustomer;

export type Paginated<T> = {
  data: T;
  limit: number;
  offset: number;
};

export interface CloverClient {
  getAccessToken: (authCode: string) => Promise<GetAccessTokenResponse | void>;
  getMerchant: (
    merchantId: string,
    longLivedAccessToken: string
  ) => Promise<GetMerchantResponse | void>;
  getCustomers: (
    merchantId: string,
    longLivedAccessToken: string,
    limit?: number,
    offset?: number
  ) => Promise<Paginated<GetCustomersResponse> | void>;
  getOrders: (
    merchantId: string,
    longLivedAccessToken: string,
    limit?: number,
    offset?: number
  ) => Promise<Paginated<GetOrdersResponse> | void>;
  getOrder: (
    id: string,
    merchantId: string,
    longLivedAccessToken: string
  ) => Promise<GetOrderResponse | void>;
  getCustomer: (
    id: string,
    merchantId: string,
    longLivedAccessToken: string
  ) => Promise<GetCustomerResponse | void>;
}
