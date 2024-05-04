import {
  Error,
  Merchant,
  ObtainTokenResponse,
  Location,
  Customer,
  Order,
} from 'square';
import { z } from 'zod';
import { SquareClientPropsSchema } from './getSquareClient';

export {
  Merchant,
  ObtainTokenResponse,
  Location,
  Address,
  Customer,
  Order,
  WebhookSubscription,
  OrderCreatedObject,
  Payment,
} from 'square';

export interface GetTokenParams {
  shortLivedToken: string;
}

export interface GetTokenResult {
  results?: ObtainTokenResponse;
  errors?: Error[];
}

export interface RefreshTokenParams {
  refreshToken: string;
}

export interface GetMerchantParams {
  merchantId: string;
  customerAccessToken: string;
}

export interface GetMerchantResult {
  merchant?: Merchant;
  errors?: Error[];
}

export interface GetLocationsParams {
  customerAccessToken: string;
}

export interface GetLocationsResult {
  locations?: Location[];
  errors?: Error[];
}

export interface GetCustomersParams {
  customerAccessToken: string;
  limit?: number;
  cursor?: string;
}

export interface GetCustomersResult {
  customers?: Customer[];
  errors?: Error[];
  cursor?: string;
}

export interface GetOrdersParams {
  customerAccessToken: string;
  locationId: string;
  cursor?: string;
  limit?: number;
}

export interface GetOrdersResult {
  orders?: Order[];
  errors?: Error[];
  cursor?: string;
}

// source https://developer.squareup.com/reference/square/webhooks
export enum EventType {
  OrderCreated = 'order.created',
  OrderUpdated = 'order.updated',
  PaymentCreated = 'payment.created',
  PaymentUpdated = 'payment.updated',
  InvoiceUpdated = 'invoice.updated',
}

export interface GetOrderParams {
  customerAccessToken: string;
  remoteOrderId: string;
}

export interface GetOrderResult {
  order?: Order;
  errors?: Error[];
}

export interface GetCustomerParams {
  customerAccessToken: string;
  customerId: string;
}

export interface GetCustomerResult {
  customer?: Customer;
  errors?: Error[];
}

export interface GetLocationParams {
  customerAccessToken: string;
  locationId: string;
}

export interface GetLocationResult {
  location?: Location;
  errors?: Error[];
}

export type SquareClientProps = z.infer<typeof SquareClientPropsSchema>;
