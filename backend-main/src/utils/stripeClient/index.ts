import Stripe from 'stripe';
import {
  CreateCustomerProps,
  CreateCustomerResult,
  CreateEphemeralKeyProps,
  CreateEphemeralKeyResult,
  CreateSetupIntentProps,
  CreateSetupIntentResult,
  GetPaymentMethodsProps,
  GetPaymentMethodsResult,
  CreateSubscriptionProps,
  CreateSubscriptionResult,
  GetInvoiceParams,
  GetInvoiceResult,
  GetPaymentIntentParams,
  GetPaymentIntentResult,
  GetPriceParams,
  GetPriceResult,
  GetSubscriptionParams,
  GetSubscriptionResult,
  CancelSubscriptionParams,
  CancelSubscriptionResult,
  UpdateSubscriptionParams,
  UpdateSubscriptionResult,
} from './types';

export interface StripeClientProps {
  accessToken?: string;
}

export default (params: StripeClientProps) => {
  if (!params.accessToken) {
    throw new Error('StripeClient: Missing parameters');
  }

  const { accessToken } = params;
  const stripe = new Stripe(accessToken, {
    apiVersion: '2022-08-01',
  });

  const getPrices = async (productId: string) => {
    return await stripe.prices.list({
      product: productId,
    });
  };

  const getPrice = async ({
    priceId,
  }: GetPriceParams): Promise<GetPriceResult> => {
    const price = await stripe.prices.retrieve(priceId);

    return {
      id: price.id,
      value: String(price.unit_amount),
    };
  };

  const createCustomer = async ({
    name,
    email,
  }: CreateCustomerProps): Promise<CreateCustomerResult> => {
    const result = await stripe.customers.create({
      description: name,
      email,
    });

    return { id: result.id, name };
  };

  const createEphemeralKey = async ({
    customerId,
  }: CreateEphemeralKeyProps): Promise<CreateEphemeralKeyResult> => {
    const result = await stripe.ephemeralKeys.create(
      {
        customer: customerId,
      },
      {
        apiVersion: '2022-08-01',
      }
    );

    if (!result.secret) {
      throw new Error('Cannot create ephemeral key');
    }

    return {
      key: result.secret,
    };
  };

  const setupIntent = async ({
    customerId,
  }: CreateSetupIntentProps): Promise<CreateSetupIntentResult> => {
    const result = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card'],
    });

    if (!result.client_secret) {
      throw new Error('Cannot create setup intent');
    }

    return {
      key: result.client_secret,
    };
  };

  const createSubscription = async ({
    customerId,
    paymentMethod,
    priceId,
  }: CreateSubscriptionProps): Promise<CreateSubscriptionResult> => {
    const result = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      default_payment_method: paymentMethod,
      payment_behavior: 'allow_incomplete', // to allow 3d secure
    });

    return {
      subscriptionId: result.id,
      invoiceId:
        typeof result.latest_invoice === 'string'
          ? result.latest_invoice
          : null,
    };
  };

  const getInvoice = async ({
    invoiceId,
  }: GetInvoiceParams): Promise<GetInvoiceResult> => {
    const result = await stripe.invoices.retrieve(invoiceId);

    return {
      paymentIntentId:
        typeof result.payment_intent === 'string'
          ? result.payment_intent
          : null,
      status: result.status,
    };
  };

  // TODO: Improve name
  const getPaymentIntent = async ({
    paymentIntentId,
  }: GetPaymentIntentParams): Promise<GetPaymentIntentResult> => {
    const result = await stripe.paymentIntents.retrieve(paymentIntentId);

    return {
      clientSecret:
        typeof result.client_secret === 'string' &&
        result.status === 'requires_action'
          ? result.client_secret
          : null,
    };
  };

  const getPaymentMethods = async ({
    customerId,
  }: GetPaymentMethodsProps): Promise<GetPaymentMethodsResult> => {
    const result = await stripe.customers.listPaymentMethods(customerId, {
      type: 'card',
    });

    return result.data.map((paymentMethod) => {
      return {
        id: paymentMethod.id,
        last4: paymentMethod.card?.last4 || '',
        brand: paymentMethod.card?.brand || '',
      };
    });
  };

  const getSubscription = async ({
    subscriptionId,
  }: GetSubscriptionParams): Promise<GetSubscriptionResult> => {
    const result = await stripe.subscriptions.retrieve(subscriptionId);
    return {
      items: result.items.data.map(({ id }) => ({ id })),
      invoiceId:
        typeof result.latest_invoice === 'string'
          ? result.latest_invoice
          : null,
    };
  };

  const cancelSubscription = async ({
    subscriptionId,
  }: CancelSubscriptionParams): Promise<CancelSubscriptionResult> => {
    await stripe.subscriptions.cancel(subscriptionId);

    return {
      success: true,
    };
  };

  const updateSubscriptionPrice = async ({
    subscriptionId,
    newPriceId,
  }: UpdateSubscriptionParams): Promise<UpdateSubscriptionResult> => {
    const subscription = await getSubscription({ subscriptionId });

    const previousPrices = subscription.items;

    await stripe.subscriptions.update(subscriptionId, {
      proration_behavior: 'none',
      items: [
        ...previousPrices.map(({ id }) => ({ id, deleted: true })),
        { price: newPriceId },
      ],
    });

    return {
      success: true,
    };
  };

  return {
    getPrices,
    getPrice,
    createCustomer,
    createEphemeralKey,
    setupIntent,
    createSubscription,
    getInvoice,
    getPaymentIntent,
    getPaymentMethods,
    getSubscription,
    cancelSubscription,
    updateSubscriptionPrice,
  };
};
