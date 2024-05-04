import { Context } from 'aws-lambda';

const mockedStripeClient = {
  cancelSubscription: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';

import { CancelSubscriptionEvent, handler as cancelSubsciption } from '.';

describe('Cancel Subscription', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return true, id cancellation succedded', async () => {
    // given
    mockedStripeClient.cancelSubscription.mockResolvedValue({
      success: true,
    });

    const event = {
      subscriptionId: {
        Payload: 'subscription-id',
      },
    };

    // when
    const result = await cancelSubsciption(event, context, callback);

    // then
    expect(result).toEqual(true);
  });

  it('should throw error, if payload is missing subscription id', async () => {
    // given
    const event = {} as CancelSubscriptionEvent;

    // when
    await cancelSubsciption(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing subscription id'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if api rejected call', async () => {
    // given
    const event = {
      subscriptionId: {
        Payload: 'subscription-id',
      },
    };
    mockedStripeClient.cancelSubscription.mockRejectedValue(
      new Error('Failed!')
    );

    // when
    await cancelSubsciption(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed!'),
      }),
      expect.anything()
    );
  });
});
