import { Context } from 'aws-lambda';

const mockedStripeClient = {
  getPrice: jest.fn(),
};

jest.mock('@utils/stripe-client', () => () => mockedStripeClient);

const mockedSsmProvider = {
  getSecret: jest.fn(),
  getProperty: jest.fn(),
};

process.env.STRIPE_ACCESS_TOKEN = 'STRIPE_ACCESS_TOKEN';
process.env.STRIPE_CAMPAIGN_PRODUCT_ID = 'STRIPE_CAMPAIGN_PRODUCT_ID';

import { GetBudgetOptionEvent, handler as getBudgetOption } from '.';

describe('Get Budget Option ', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    delete process.env.STRIPE_ACCESS_TOKEN;
    delete process.env.STRIPE_CAMPAIGN_PRODUCT_ID;
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return price id, price value and service fee', async () => {
    // given
    mockedStripeClient.getPrice.mockResolvedValue({
      id: 'price-id',
      value: '9000',
    });
    mockedSsmProvider.getProperty.mockResolvedValueOnce('4900');
    mockedSsmProvider.getSecret.mockResolvedValue({
      accessToken: 'accessToken',
      campaignProductId: 'campaignProductId',
    });

    const event = {
      arguments: {
        priceId: 'price-id',
      },
    };

    // when
    const result = await getBudgetOption(
      event,
      context,
      callback,
      mockedSsmProvider
    );

    // then
    expect(result).toEqual({
      id: 'price-id',
      value: '9000',
      serviceFee: '4900',
    });
  });

  it('should throw error, if input is missing', async () => {
    // given
    const event = {} as GetBudgetOptionEvent;
    mockedSsmProvider.getProperty.mockResolvedValueOnce('4900');
    mockedSsmProvider.getSecret.mockResolvedValue({
      accessToken: 'accessToken',
      campaignProductId: 'campaignProductId',
    });

    // when
    await getBudgetOption(event, context, callback, mockedSsmProvider);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing price id'),
      }),
      expect.anything()
    );
  });

  it('should throw error if returned price is incorrect', async () => {
    // given
    mockedStripeClient.getPrice.mockResolvedValue({
      id: 'price-id',
      notValue: 'not-value',
    });
    mockedSsmProvider.getSecret.mockResolvedValue({
      accessToken: 'accessToken',
      campaignProductId: 'campaignProductId',
    });
    mockedSsmProvider.getProperty.mockResolvedValueOnce('4900');
    const event = {
      arguments: {
        priceId: 'price-id',
      },
    };

    // when
    await getBudgetOption(event, context, callback, mockedSsmProvider);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing stripe price'),
      }),
      expect.anything()
    );
  });
});
