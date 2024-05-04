import Stripe from 'stripe';

export interface CreateCustomerProps {
  name: string;
  email: string;
}

export interface CreateCustomerResult {
  id: string;
  name: string;
}

export interface CreateEphemeralKeyProps {
  customerId: string;
}

export interface CreateEphemeralKeyResult {
  key: string;
}

export interface CreateSetupIntentProps {
  customerId: string;
}

export interface CreateSetupIntentResult {
  key: string;
}

export interface GetPaymentMethodsProps {
  customerId: string;
}

export type GetPaymentMethodsResult = Array<{
  id: string;
  last4: string;
  brand: string;
}>;

export interface CreateSubscriptionProps {
  customerId: string;
  priceId: string;
  paymentMethod: string;
}

export interface CreateSubscriptionResult {
  subscriptionId: string;
  invoiceId: string | null;
}

export interface GetInvoiceParams {
  invoiceId: string;
}

export interface GetInvoiceResult {
  paymentIntentId: string | null;
  status: Stripe.Invoice.Status | null;
}

export interface GetPaymentIntentParams {
  paymentIntentId: string;
}

export interface GetPaymentIntentResult {
  clientSecret: string | null;
}

export interface GetPriceParams {
  priceId: string;
}

export interface GetPriceResult {
  id: string | null;
  value: string | null;
}

export interface GetSubscriptionParams {
  subscriptionId: string;
}

export interface GetSubscriptionResult {
  invoiceId: string | null;
  items: {
    id: string;
  }[];
}

export interface CancelSubscriptionParams {
  subscriptionId: string;
}

export interface CancelSubscriptionResult {
  success: boolean;
}

export interface UpdateSubscriptionParams {
  subscriptionId: string;
  newPriceId: string;
}

export interface UpdateSubscriptionResult {
  success: boolean;
}
