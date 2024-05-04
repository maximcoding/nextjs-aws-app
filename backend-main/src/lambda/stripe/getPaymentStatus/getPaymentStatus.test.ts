import { PaymentStatus } from '@utils/prisma';
import { Context } from 'aws-lambda';

const mockedStripeClient = {
  getSubscription: jest.fn(),
  getInvoice: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { handler as getPaymentStatus, GetPaymentStatusEvent } from '.';

describe('getPaymentStatus', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return done, if invoice status is "paid"', async () => {
    // given
    mockedStripeClient.getSubscription.mockResolvedValue({
      invoiceId: 'invoice-id',
    });

    mockedStripeClient.getInvoice.mockResolvedValue({
      status: 'paid',
    });

    const event = {
      subscriptionId: 'subscription-id',
    };

    // when
    const result = await getPaymentStatus(event, context, callback);

    // then
    expect(result).toEqual(PaymentStatus.done);
  });

  it('should return incomplete, if status invoice status is draft or open', async () => {
    // given
    const event = {
      subscriptionId: 'subscriptionId',
    };
    mockedStripeClient.getSubscription.mockResolvedValue({
      invoiceId: 'invoice-id',
    });
    mockedStripeClient.getInvoice
      .mockResolvedValueOnce({
        status: 'open',
      })
      .mockResolvedValueOnce({
        status: 'draft',
      });

    // when
    const resultOpen = await getPaymentStatus(event, context, callback);
    const resultDraft = await getPaymentStatus(event, context, callback);

    // then
    expect(resultOpen).toEqual(PaymentStatus.incomplete);
    expect(resultDraft).toEqual(PaymentStatus.incomplete);
  });

  it('should return failed, if invoide status is set to void, deleted or uncollectible', async () => {
    // given
    const event = {
      subscriptionId: 'subscriptionId',
    };
    mockedStripeClient.getSubscription.mockResolvedValue({
      invoiceId: 'invoice-id',
    });
    mockedStripeClient.getInvoice
      .mockResolvedValueOnce({
        status: 'void',
      })
      .mockResolvedValueOnce({
        status: 'deleted',
      })
      .mockResolvedValueOnce({
        status: 'uncollectible',
      });

    // when
    const resultVoid = await getPaymentStatus(event, context, callback);
    const resultDeleted = await getPaymentStatus(event, context, callback);
    const resultUncollectible = await getPaymentStatus(
      event,
      context,
      callback
    );

    // then
    expect(resultVoid).toEqual(PaymentStatus.failed);
    expect(resultDeleted).toEqual(PaymentStatus.failed);
    expect(resultUncollectible).toEqual(PaymentStatus.failed);
  });

  it('should throw error if stripe didnt return subscription', async () => {
    // given
    mockedStripeClient.getSubscription.mockResolvedValue({ invoiceId: null });

    const event = {
      subscriptionId: 'subscription-id',
    };

    // when
    await getPaymentStatus(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Invoice for subscription not found'),
      }),
      expect.anything()
    );
  });

  it('should return failed, if stripe didnt return invoice status', async () => {
    // given
    mockedStripeClient.getSubscription.mockResolvedValue({
      invoiceId: 'invoice-id',
    });

    mockedStripeClient.getInvoice.mockResolvedValue({});

    const event = {
      subscriptionId: 'subscription-id',
    };

    // when
    const result = await getPaymentStatus(event, context, callback);

    // then
    expect(result).toEqual(PaymentStatus.failed);
  });

  it('should throw an error, if subscription id is missing', async () => {
    // given
    mockedStripeClient.getSubscription.mockResolvedValue({ invoiceId: null });

    mockedStripeClient.getInvoice.mockResolvedValue({});

    const event = {} as GetPaymentStatusEvent;

    // when
    await getPaymentStatus(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing subscription id'),
      }),
      expect.anything()
    );
  });
});
