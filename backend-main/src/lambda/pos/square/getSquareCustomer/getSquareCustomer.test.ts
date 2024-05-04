import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as getSquareCustomer, GetSquareCustomerEvent } from './';

describe('getSquareCustomer', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateCustomer instance', async () => {
    // given
    const customerPayload = {
      phoneNumber: `phone-number-${Math.random()}`,
      emailAddress: `email-${Math.random()}`,
      some: 'other',
      data: {
        that: 'doesnt',
        matter: true,
      },
    };
    squareClientMock.getCustomer.mockResolvedValue({
      customer: customerPayload,
    });

    const squareAccessToken = 'square-token';
    const squareCustomerId = 'customer-id';
    const event = {
      arguments: {
        squareAccessToken,
        squareCustomerId,
      },
    };

    // when
    const result = await getSquareCustomer(event, context, callback);

    // then

    expect(result).toEqual(
      expect.objectContaining({
        email: customerPayload.emailAddress,
        phoneNumber: customerPayload.phoneNumber,
        posData: customerPayload,
      })
    );
  });

  it('should throw validation error, if event arguments are empty', async () => {
    // given
    const event = {
      arguments: {},
    } as GetSquareCustomerEvent;

    // when
    await getSquareCustomer(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error, if square client failed', async () => {
    // given
    const event = {
      arguments: {
        squareAccessToken: 'token',
        squareCustomerId: 'customer-id',
      },
    };
    squareClientMock.getCustomer.mockRejectedValue(new Error('Request failed'));

    // when
    await getSquareCustomer(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Request failed'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if square client returned errors', async () => {
    // given
    const event = {
      arguments: {
        squareAccessToken: 'token',
        squareCustomerId: 'customer-id',
      },
    };
    squareClientMock.getCustomer.mockResolvedValue({
      errors: [new Error('Request failed')],
    });

    // when
    await getSquareCustomer(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get square customer'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if square client did not returned customer', async () => {
    // given
    const event = {
      arguments: {
        squareAccessToken: 'token',
        squareCustomerId: 'customer-id',
      },
    };
    squareClientMock.getCustomer.mockResolvedValue({});

    // when
    await getSquareCustomer(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get square customer'),
      }),
      expect.anything()
    );
  });
});
