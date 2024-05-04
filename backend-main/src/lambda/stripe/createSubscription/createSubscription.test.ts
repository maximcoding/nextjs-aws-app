import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

const mockedStripeClient = {
  createSubscription: jest.fn(),
  getInvoice: jest.fn(),
  getPaymentIntent: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { CreateSubscriptionEvent, handler as createSubscription } from '.';

describe('Create Subscription', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return subscription id and payment secret', async () => {
    // given
    mockedStripeClient.createSubscription.mockResolvedValue({
      subscriptionId: 'subscription-id',
      invoiceId: 'invoice-id',
    });

    mockedStripeClient.getInvoice.mockResolvedValue({
      paymentIntentId: 'setup-intent-id',
    });

    mockedStripeClient.getPaymentIntent.mockResolvedValue({
      clientSecret: 'payment-secret',
    });

    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    };

    // when
    const result = await createSubscription(event, context, callback);

    // then
    expect(result).toEqual({
      subscriptionId: 'subscription-id',
      clientSecret: 'payment-secret',
    });
  });

  it('should throw error, if user has no stripe id', async () => {
    // given
    const event = {
      arguments: {
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    } as CreateSubscriptionEvent;

    // when
    await createSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw validation error if input is missing properties', async () => {
    // given
    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
      },
    } as CreateSubscriptionEvent;

    // when
    await createSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error if stripe client failed to create subscription', async () => {
    // given
    mockedStripeClient.createSubscription.mockRejectedValue(
      new Error('Create subscription failed!')
    );

    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    };

    // when
    await createSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Create subscription failed'),
      }),
      expect.anything()
    );
  });

  it('should throw error if invoice was missing in subscription', async () => {
    // given
    mockedStripeClient.createSubscription.mockResolvedValue({
      subscriptionId: 'subscription-id',
    });

    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    };

    // when
    await createSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing invoice id'),
      }),
      expect.anything()
    );
  });

  it('should throw error if payment intent was missing in invoice', async () => {
    // given
    mockedStripeClient.createSubscription.mockResolvedValue({
      subscriptionId: 'subscription-id',
      invoiceId: 'invoice-id',
    });

    mockedStripeClient.getInvoice.mockResolvedValue({});

    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    };

    // when
    await createSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing payment intent id'),
      }),
      expect.anything()
    );
  });

  it('should ignore client secret, if not provided by getIntent method', async () => {
    // given
    mockedStripeClient.createSubscription.mockResolvedValue({
      subscriptionId: 'subscription-id',
      invoiceId: 'invoice-id',
    });

    mockedStripeClient.getInvoice.mockResolvedValue({
      paymentIntentId: 'payment-intent-id',
    });

    mockedStripeClient.getPaymentIntent.mockResolvedValue({});

    const event = {
      arguments: {
        customerId: 'cognito-id',
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
      },
    };

    // when
    const response = await createSubscription(event, context, callback);

    // then
    expect(response).toEqual({
      subscriptionId: 'subscription-id',
    });
  });
});
