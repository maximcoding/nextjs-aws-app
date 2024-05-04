import { ErrorCode } from '@utils/errors';
import { CampaignStatus, PaymentStatus } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

const mockedStripeClient = {
  updateSubscriptionPrice: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { handler as updateSubscription, UpdateSubscriptionEvent } from '.';
import { Campaign } from '../../campaign/validators';

describe('Update Subscription', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return true if update was a success', async () => {
    // given
    mockedStripeClient.updateSubscriptionPrice.mockResolvedValue({
      success: true,
    });

    const event = {
      arguments: {
        priceId: 'price-id',
        campaign: {
          id: 'campaignId',
          name: 'campaignName',
          budget: '34900',
          storeId: 'storeId',
          status: CampaignStatus.active,
          paymentId: 'subscription_id',
          paymentStatus: PaymentStatus.incomplete,
        } as Campaign,
      },
    };

    // when
    const result = await updateSubscription(event, context, callback);

    // then
    expect(result).toEqual(true);
  });

  it('should throw error, if campaign has no payment id', async () => {
    // given
    const event = {
      arguments: {
        priceId: 'price-id',
        campaign: {
          id: 'campaignId',
          name: 'campaignName',
          budget: '34900',
          storeId: 'storeId',
          status: CampaignStatus.active,
          paymentId: null,
          paymentStatus: PaymentStatus.incomplete,
        },
      },
    };

    // when
    await updateSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.CAMPAIGN_NO_PAYMENT_SETUP,
      }),
      expect.anything()
    );
  });

  it('should throw validation error if input is missing properties', async () => {
    // given
    const event = {
      arguments: {
        priceId: 'price-id',
      },
    } as UpdateSubscriptionEvent;

    // when
    await updateSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error if stripe client failed to update subscription', async () => {
    // given
    mockedStripeClient.updateSubscriptionPrice.mockRejectedValue(
      new Error('Update subscription failed!')
    );

    const event = {
      arguments: {
        campaign: {
          id: 'campaignId',
          name: 'campaignName',
          budget: '34900',
          storeId: 'storeId',
          status: CampaignStatus.active,
          paymentId: 'paymentId',
          paymentStatus: PaymentStatus.incomplete,
        },
        priceId: 'price-id',
      },
    };

    // when
    await updateSubscription(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.STRIPE_FAILED_TO_UPDATE_SUBSCRIPTION,
      }),
      expect.anything()
    );
  });
});
