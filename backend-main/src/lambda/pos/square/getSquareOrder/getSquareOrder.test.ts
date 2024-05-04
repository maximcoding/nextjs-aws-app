import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as getSquareOrder, GetSquareOrderEvent } from './';

describe('getSquareOrder', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateOrder instance', async () => {
    // given
    const consumerId = 'consumer-id';

    const orderPayload = {
      id: 'remote-id',
      some: 'other',
      values: true,
      customerId: consumerId,
    };

    squareClientMock.getOrder.mockResolvedValue({
      order: orderPayload,
    });

    const squareAccessToken = 'square-token';
    const remoteOrderId = 'order-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        remoteOrderId,
        storeId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrder(event, context, callback);

    // then

    expect(result).toEqual({
      createOrder: expect.objectContaining({
        remoteId: orderPayload.id,
        storeId,
        posType: 'square',
        posData: orderPayload,
      }),
      remoteConsumerId: consumerId,
    });
  });

  it('returns consumer id found in tenders list', async () => {
    // given
    const consumerId = 'consumer-id';

    const orderPayload = {
      id: 'remote-id',
      some: 'other',
      values: true,
      tenders: [
        {
          id: 'some-tender-id',
          type: 'CARD',
          customerId: consumerId,
        },
      ],
    };

    squareClientMock.getOrder.mockResolvedValue({
      order: orderPayload,
    });

    const squareAccessToken = 'square-token';
    const remoteOrderId = 'order-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        remoteOrderId,
        storeId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrder(event, context, callback);

    // then

    expect(result).toEqual({
      createOrder: expect.objectContaining({
        remoteId: orderPayload.id,
        storeId,
        posType: 'square',
        posData: orderPayload,
      }),
      remoteConsumerId: consumerId,
    });
  });

  it('should keep lineItems property in posData', async () => {
    // given
    const consumerId = 'consumer-id';

    const orderPayload = {
      id: 'remote-id',
      some: 'other',
      values: true,
      customerId: consumerId,
      lineItems: ['Hello!'],
    };

    squareClientMock.getOrder.mockResolvedValue({
      order: orderPayload,
    });

    const squareAccessToken = 'square-token';
    const remoteOrderId = 'order-id';
    const storeId = 'store-id';

    const event = {
      arguments: {
        squareAccessToken,
        remoteOrderId,
        storeId,
        storeCurrency: 'USD',
      },
    };

    // when
    const result = await getSquareOrder(event, context, callback);

    // then

    expect(result?.createOrder.posData).toEqual(
      expect.objectContaining({
        lineItems: ['Hello!'],
      })
    );
  });

  it('should throw validation error, if event arguments are empty', async () => {
    // given
    const event = {
      arguments: {},
    } as GetSquareOrderEvent;

    // when
    await getSquareOrder(event, context, callback);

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
        remoteOrderId: 'order-id',
        storeId: 'store-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrder.mockRejectedValue(new Error('Request failed'));

    // when
    await getSquareOrder(event, context, callback);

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
        remoteOrderId: 'order-id',
        storeId: 'store-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrder.mockResolvedValue({
      errors: [new Error('Request failed')],
    });

    // when
    await getSquareOrder(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Received errors from Square'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if square client did not returned order', async () => {
    // given
    const event = {
      arguments: {
        squareAccessToken: 'token',
        remoteOrderId: 'order-id',
        storeId: 'store-id',
        storeCurrency: 'USD',
      },
    };
    squareClientMock.getOrder.mockResolvedValue({});

    // when
    await getSquareOrder(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Result from Square missing order'),
      }),
      expect.anything()
    );
  });
});
