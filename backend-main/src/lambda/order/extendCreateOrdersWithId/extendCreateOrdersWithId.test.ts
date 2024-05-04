import { OrderConversion } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

import {
  handler as extendCreateOrderWithId,
  ExtendCreateOrderWithIdEvent,
} from '.';

describe('extendCreateOrderWithId()', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateOrderWithId instance', async () => {
    // given
    const orders = [
      {
        id: 'order-id-1',
        phoneNumber: '0-customer-1',
        remoteId: 'remote-id-1',
        storeId: 'store-id',
        consumerId: 'consumer-id-1',
        posType: 'unknown',
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
      {
        id: 'order-id-2',
        phoneNumber: '0-customer-2',
        remoteId: 'remote-id-2',
        storeId: 'store-id',
        consumerId: 'consumer-id-2',
        posType: 'unknown',
        price: '10000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
      {
        id: 'order-id-3',
        phoneNumber: '0-customer-3',
        remoteId: 'remote-id-3',
        storeId: 'store-id-2',
        consumerId: 'consumer-id-3',
        posType: 'unknown',
        price: '8000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
    ];

    const createOrders = [
      {
        remoteId: 'remote-id-1',
        storeId: 'store-id',
        consumerRemoteId: 'consumer-remote-id-1',
        posType: 'unknown',
        posData: {},
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: 'remote-id-2',
        storeId: 'store-id',
        consumerRemoteId: 'consumer-remote-id-2',
        posType: 'unknown',
        posData: {},
        price: '10000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: 'remote-id-3',
        posType: 'unknown',
        storeId: 'store-id-2',
        consumerRemoteId: 'consumer-remote-id-3',
        posData: {},
        price: '8000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
    ];
    const event = {
      arguments: {
        orders,
        createOrders,
      },
    };

    // when
    const result = await extendCreateOrderWithId(event, context, callback);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          id: 'order-id-1',
          remoteId: 'remote-id-1',
          storeId: 'store-id',
          consumerRemoteId: 'consumer-remote-id-1',
          consumerId: 'consumer-id-1',
          posType: 'unknown',
          posData: {},
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.organic,
        },
        {
          id: 'order-id-2',
          remoteId: 'remote-id-2',
          storeId: 'store-id',
          consumerRemoteId: 'consumer-remote-id-2',
          consumerId: 'consumer-id-2',
          posType: 'unknown',
          posData: {},
          price: '10000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.organic,
        },
        {
          id: 'order-id-3',
          remoteId: 'remote-id-3',
          posType: 'unknown',
          storeId: 'store-id-2',
          consumerRemoteId: 'consumer-remote-id-3',
          consumerId: 'consumer-id-3',
          posData: {},
          price: '8000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.organic,
        },
      ])
    );
  });

  it('should filter out orderswithout matching remote id', async () => {
    // given
    const orders = [
      {
        id: 'order-id-1',
        phoneNumber: '0-customer-1',
        remoteId: 'remote-id-1',
        storeId: 'store-id',
        consumerId: 'consumer-id',
        posType: 'unknown',
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
      {
        id: 'order-id-2',
        phoneNumber: '0-customer-2',
        remoteId: 'remote-id-2',
        storeId: 'store-id',
        consumerId: 'consumer-id',
        posType: 'unknown',
        price: '10000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
    ];

    const createOrders = [
      {
        remoteId: 'remote-id-1',
        storeId: 'store-id',
        consumerId: 'consumer-id',
        posType: 'unknown',
        posData: {},
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: 'remote-id-2',
        storeId: 'store-id',
        consumerId: 'consumer-id',
        posType: 'unknown',
        posData: {},
        price: '10000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: 'remote-id-3',
        posType: 'unknown',
        storeId: 'store-id-2',
        consumerId: 'consumer-id-1',
        posData: {},
        price: '8000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
      },
    ];
    const event = {
      arguments: {
        orders,
        createOrders,
      },
    };

    // when
    const result = await extendCreateOrderWithId(event, context, callback);

    // then
    expect(result).toEqual(
      expect.not.arrayContaining([
        expect.objectContaining({
          remoteId: 'remote-id-3',
        }),
      ])
    );
  });

  it('should throw validation error if payload is missing', async () => {
    // given
    const event = {
      arguments: {},
    } as ExtendCreateOrderWithIdEvent;

    // when
    await extendCreateOrderWithId(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
