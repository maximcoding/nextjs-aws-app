import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as getSquareOrders, GetSquareOrdersEvent } from './';

describe('getSquareOrders', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateOrder instances', async () => {
    // given
    const ordersPayload = [
      {
        id: 'remote-id-1',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
      },
      {
        id: 'remote-id-2',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
      },
      {
        id: 'remote-id-3',
        customerId: 'customer-square-id-2',
        some: 'other',
        values: true,
      },
    ];
    squareClientMock.getOrders.mockResolvedValue({
      orders: ordersPayload,
    });

    const squareAccessToken = 'square-token';
    const locationId = 'location-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        storeId,
        squareLocationId: locationId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrders(event, context, callback);

    // then
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: ordersPayload[0].id,
          storeId,
          consumerRemoteId: ordersPayload[0].customerId,
          posType: 'square',
          posData: ordersPayload[0],
        }),
        expect.objectContaining({
          remoteId: ordersPayload[1].id,
          storeId,
          consumerRemoteId: ordersPayload[1].customerId,
          posType: 'square',
          posData: ordersPayload[1],
        }),
        expect.objectContaining({
          remoteId: ordersPayload[2].id,
          storeId,
          consumerRemoteId: ordersPayload[2].customerId,
          posType: 'square',
          posData: ordersPayload[2],
        }),
      ])
    );
  });

  it('should extract customerId from tenders', async () => {
    // given
    const ordersPayload = [
      {
        id: 'remote-id-1',
        some: 'other',
        values: true,
        tenders: [{ customerId: 'tender-remote-id' }],
      },
      {
        id: 'remote-id-2',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
      },
      {
        id: 'remote-id-3',
        customerId: 'customer-square-id-2',
        some: 'other',
        values: true,
      },
    ];
    squareClientMock.getOrders.mockResolvedValue({
      orders: ordersPayload,
    });

    const squareAccessToken = 'square-token';
    const locationId = 'location-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        storeId,
        squareLocationId: locationId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrders(event, context, callback);

    // then
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: ordersPayload[0].id,
          storeId,
          consumerRemoteId: 'tender-remote-id',
          posType: 'square',
          posData: ordersPayload[0],
        }),
        expect.objectContaining({
          remoteId: ordersPayload[1].id,
          storeId,
          consumerRemoteId: ordersPayload[1].customerId,
          posType: 'square',
          posData: ordersPayload[1],
        }),
        expect.objectContaining({
          remoteId: ordersPayload[2].id,
          storeId,
          consumerRemoteId: ordersPayload[2].customerId,
          posType: 'square',
          posData: ordersPayload[2],
        }),
      ])
    );
  });

  it('should omit lineItems from the POSData instances', async () => {
    // given
    const ordersPayload = [
      {
        id: 'remote-id-1',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
        lineItems: ['I am not important enough!'],
      },
      {
        id: 'remote-id-2',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
        lineItems: ['Am I supposed to be here?'],
      },
    ];
    squareClientMock.getOrders.mockResolvedValue({
      orders: ordersPayload,
    });

    const squareAccessToken = 'square-token';
    const locationId = 'location-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        storeId,
        squareLocationId: locationId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrders(event, context, callback);

    // then
    expect(
      (result?.elements[0].posData as { lineItems: unknown }).lineItems
    ).toEqual(undefined);

    expect(
      (result?.elements[1].posData as { lineItems: unknown }).lineItems
    ).toEqual(undefined);
  });

  it('should return cursor, if it was present in the response', async () => {
    // given
    const ordersPayload = [
      {
        id: 'remote-id-1',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
      },
      {
        id: 'remote-id-2',
        customerId: 'customer-square-id-1',
        some: 'other',
        values: true,
      },
      {
        id: 'remote-id-3',
        customerId: 'customer-square-id-2',
        some: 'other',
        values: true,
      },
    ];
    squareClientMock.getOrders.mockResolvedValue({
      orders: ordersPayload,
      cursor: 'cursor-to-the-rest-of-orders',
    });

    const squareAccessToken = 'square-token';
    const locationId = 'location-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        storeId,
        squareLocationId: locationId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrders(event, context, callback);

    // then
    expect(result?.cursor).toEqual('cursor-to-the-rest-of-orders');
  });

  it('should use provided cursor and limit', async () => {
    // given
    squareClientMock.getOrders.mockResolvedValue({
      orders: [],
    });

    const squareAccessToken = 'square-token';
    const locationId = 'location-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        storeId,
        squareLocationId: locationId,
        cursor: 'start here',
        limit: 5,
        storeCurrency: 'USD',
      },
    };

    // when
    await getSquareOrders(event, context, callback);

    // then
    expect(squareClientMock.getOrders).toHaveBeenCalledWith({
      customerAccessToken: squareAccessToken,
      locationId,
      cursor: 'start here',
      limit: 5,
    });
  });

  it('should throw validation error, if event arguments are empty', async () => {
    // given
    const event = {
      arguments: {},
    } as GetSquareOrdersEvent;

    // when
    await getSquareOrders(event, context, callback);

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
        squareAccessToken: 'access-token',
        storeId: 'store-id',
        squareLocationId: 'location-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrders.mockRejectedValue(new Error('Request failed'));

    // when
    await getSquareOrders(event, context, callback);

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
        squareAccessToken: 'access-token',
        storeId: 'store-id',
        squareLocationId: 'location-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrders.mockResolvedValue({
      errors: [new Error('Request failed')],
    });

    // when
    await getSquareOrders(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get square order'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if square client did not returned orders', async () => {
    // given
    const event = {
      arguments: {
        squareAccessToken: 'access-token',
        storeId: 'store-id',
        squareLocationId: 'location-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrders.mockResolvedValue({});

    // when
    await getSquareOrders(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get square order'),
      }),
      expect.anything()
    );
  });
});
