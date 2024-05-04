import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as getSquareCustomers, GetSquareCustomersEvent } from './';

describe('getSquareCustomer', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateCustomer instance', async () => {
    // given
    const customersPayload = [
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'doesnt',
          matter: true,
        },
      },
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'still',
          doesnt: 'matters',
        },
      },
    ];
    squareClientMock.getCustomers.mockResolvedValue({
      customers: customersPayload,
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
      },
    };

    // when
    const result = await getSquareCustomers(event, context, callback);

    // then

    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          email: customersPayload[0].emailAddress,
          phoneNumber: customersPayload[0].phoneNumber,
          posData: customersPayload[0],
        }),

        expect.objectContaining({
          email: customersPayload[1].emailAddress,
          phoneNumber: customersPayload[1].phoneNumber,
          posData: customersPayload[1],
        }),
      ])
    );
  });

  it('should return cursor, if it was present in the response', async () => {
    // given
    const customersPayload = [
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'doesnt',
          matter: true,
        },
      },
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'still',
          doesnt: 'matters',
        },
      },
    ];
    squareClientMock.getCustomers.mockResolvedValue({
      customers: customersPayload,
      cursor: 'cursor-to-the-rest-of-customers',
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
      },
    };

    // when
    const result = await getSquareCustomers(event, context, callback);

    // then

    expect(result?.cursor).toEqual('cursor-to-the-rest-of-customers');
  });

  it('should use provided cursor and limit', async () => {
    // given
    const customersPayload = [
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'doesnt',
          matter: true,
        },
      },
      {
        phoneNumber: `phone-number-${Math.random()}`,
        emailAddress: `email-${Math.random()}`,
        some: 'other',
        data: {
          that: 'still',
          doesnt: 'matters',
        },
      },
    ];
    squareClientMock.getCustomers.mockResolvedValue({
      customers: customersPayload,
      cursor: 'cursor-to-the-rest-of-customers',
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
        cursor: 'start from me!',
        limit: 5,
      },
    };

    // when
    await getSquareCustomers(event, context, callback);

    // then

    expect(squareClientMock.getCustomers).toHaveBeenCalledWith({
      customerAccessToken: squareAccessToken,
      cursor: 'start from me!',
      limit: 5,
    });
  });

  it('should throw validation error, if event arguments are empty', async () => {
    // given
    const event = {
      arguments: {},
    } as GetSquareCustomersEvent;

    // when
    await getSquareCustomers(event, context, callback);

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
      },
    };
    squareClientMock.getCustomers.mockRejectedValue(
      new Error('Request failed')
    );

    // when
    await getSquareCustomers(event, context, callback);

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
    squareClientMock.getCustomers.mockResolvedValue({
      errors: [new Error('Request failed')],
    });

    // when
    await getSquareCustomers(event, context, callback);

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
    squareClientMock.getCustomers.mockResolvedValue({});

    // when
    await getSquareCustomers(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get square customer'),
      }),
      expect.anything()
    );
  });
});
