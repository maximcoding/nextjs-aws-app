import { Context } from 'aws-lambda';
import { ZodError } from 'zod';
import { User } from '../../user/validators';

const mockedStripeClient = {
  createCustomer: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { handler as createCustomer } from './';

describe('Create Customer', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const getEvent = () => ({
    user: {
      Payload: {
        id: 'user-id',
        cognitoId: 'cognito-id',
        firstName: 'Lorem',
        lastName: 'Ipsum',
        email: 'lorem@ipsum.com',
      },
    },
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return created customer id', async () => {
    // given
    mockedStripeClient.createCustomer.mockImplementation((args) => ({
      id: 'stripe_id',
      name: args.name,
    }));
    const event = getEvent();

    // when
    const result = await createCustomer(event, context, callback);

    // then
    expect(result).toEqual({
      stripeId: 'stripe_id',
    });
  });

  it('should throw error, if missing parameters', async () => {
    // given
    mockedStripeClient.createCustomer.mockImplementation((args) => ({
      id: 'stripe_id',
      name: args.name,
    }));

    // when
    await createCustomer(
      {
        user: {
          Payload: {
            id: 'user-id',
            cognitoId: 'cognito-id',
            firstName: 'Lorem',
            lastName: 'Ipsum',
          } as User,
        },
      },
      context,
      callback
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should pass without first and second name', async () => {
    // given
    mockedStripeClient.createCustomer.mockImplementation((args) => ({
      id: 'stripe_id',
      name: args.name,
    }));

    // when
    const result = await createCustomer(
      {
        user: {
          Payload: {
            id: 'user-id',
            cognitoId: 'cognito-id',
            email: 'email@email.com',
          } as User,
        },
      },
      context,
      callback
    );

    // then
    expect(result).toEqual({
      stripeId: 'stripe_id',
    });
  });
});
