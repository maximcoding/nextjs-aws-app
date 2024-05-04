import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

const mockedStripeClient = {
  createEphemeralKey: jest.fn(),
  setupIntent: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { CreateSetupIntentEvent, handler as createSetupIntent } from './';

describe('Create Setup Intent', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return ephemeral key, setup intent key and customer id', async () => {
    // given
    mockedStripeClient.createEphemeralKey.mockResolvedValue({
      key: 'ephemeral-key',
    });

    mockedStripeClient.setupIntent.mockResolvedValue({
      key: 'setup-intent-key',
    });

    const event = {
      user: {
        Payload: {
          id: 'user-id',
          cognitoId: 'cognito-id',
          firstName: 'Lorem',
          lastName: 'Ipsum',
          email: 'lorem@ipsum.com',
          stripeId: 'stripe-id',
        },
      },
    };

    // when
    const result = await createSetupIntent(event, context, callback);

    // then
    expect(result).toEqual({
      customerId: 'stripe-id',
      ephemeralKey: 'ephemeral-key',
      setupIntentKey: 'setup-intent-key',
    });
  });

  it('should throw error, if user has no stripe id', async () => {
    // given
    const event = {
      user: {
        Payload: {
          id: 'user-id',
          cognitoId: 'cognito-id',
          firstName: 'Lorem',
          lastName: 'Ipsum',
          email: 'lorem@ipsum.com',
        },
      },
    };

    // when
    await createSetupIntent(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('User has no stripe id set up'),
      }),
      expect.anything()
    );
  });

  it('should throw error if stripe client failed to create ephemeral key', async () => {
    // given
    mockedStripeClient.createEphemeralKey.mockRejectedValue(
      new Error('Failed to create key')
    );
    const event = {
      user: {
        Payload: {
          id: 'user-id',
          cognitoId: 'cognito-id',
          firstName: 'Lorem',
          lastName: 'Ipsum',
          email: 'lorem@ipsum.com',
          stripeId: 'stripe-id',
        },
      },
    };

    // when
    await createSetupIntent(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to create key'),
      }),
      expect.anything()
    );
  });

  it('should throw error if stripe client failed to create ephemeral key', async () => {
    // given
    mockedStripeClient.createEphemeralKey.mockResolvedValue({
      key: 'ephemeral-key',
    });

    mockedStripeClient.setupIntent.mockRejectedValue(
      new Error('Failed to Setup Intent')
    );
    const event = {
      user: {
        Payload: {
          id: 'user-id',
          cognitoId: 'cognito-id',
          firstName: 'Lorem',
          lastName: 'Ipsum',
          email: 'lorem@ipsum.com',
          stripeId: 'stripe-id',
        },
      },
    };

    // when
    await createSetupIntent(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to Setup Intent'),
      }),
      expect.anything()
    );
  });

  it('should throw error if user is missing in parameters', async () => {
    // given
    mockedStripeClient.createEphemeralKey.mockResolvedValue({
      key: 'ephemeral-key',
    });

    mockedStripeClient.setupIntent.mockRejectedValue(
      new Error('Failed to Setup Intent')
    );

    // when
    await createSetupIntent({} as CreateSetupIntentEvent, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
