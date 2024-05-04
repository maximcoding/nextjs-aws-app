import { ZodError } from 'zod';
import { OrderConversion } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { CreateOrder } from '../validators';

jest.mock('@utils/dynamo-db-client');

const tableName = 'OrderPosDataV2';
process.env.TABLE_NAME = tableName;

import { handler as saveOrderPosData, SaveOrderPosDataEvent } from './';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';

describe('saveOrderPosData', () => {
  const context = {} as Context;
  const callback = jest.fn();

  let client: DocumentClient;

  beforeAll(async () => {
    client = getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => {
    delete process.env.TABLE_NAME;
  });

  it('should return pos data for order', async () => {
    // given
    const event = {
      arguments: {
        createOrder: {
          remoteId: 'remote-order-id',
          storeId: 'store-id',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.new,
        },
        orderId: `order-id-${Math.random()}`,
      },
    };
    // when
    const result = await saveOrderPosData(event, context, callback, client);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        orderId: event.arguments.orderId,
        type: 'unknown',
        data: {
          data: 'from',
          pos: true,
        },
        createdAt: expect.any(String),
      })
    );
  });

  it('should save retrieveable pos data for order', async () => {
    // given
    const event = {
      arguments: {
        createOrder: {
          remoteId: 'remote-order-id',
          storeId: 'store-id',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.new,
        },
        orderId: `order-id-${Math.random()}`,
      },
    };

    // when
    await saveOrderPosData(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          orderId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [event.arguments.orderId],
          },
        },
      })
      .promise();

    expect(data.Items).toEqual(
      expect.arrayContaining([
        {
          orderId: event.arguments.orderId,
          type: 'unknown',
          data: {
            data: 'from',
            pos: true,
          },
          createdAt: expect.any(String),
        },
      ])
    );
  });

  it('should save retrieveable pos data for the already existing order', async () => {
    // given
    const orderId = `order-id-${Math.random()}`;
    await client
      .put({
        TableName: tableName,
        Item: {
          orderId,
          type: 'square',
          data: {
            another: 'data',
          },
          createdAt: new Date('2020-12-12').toISOString(),
        },
      })
      .promise();
    const event = {
      arguments: {
        createOrder: {
          remoteId: 'remote-order-id',
          storeId: 'store-id',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.new,
        },
        orderId,
      },
    };

    // when
    await saveOrderPosData(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          orderId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [orderId],
          },
        },
      })
      .promise();

    expect(data.Count).toEqual(2);
  });

  it('should throw error if order is missing', async () => {
    // given
    const event = {
      arguments: {
        createOrder: {
          remoteId: 'remote-order-id',
          storeId: 'store-id',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.new,
        } as CreateOrder,
      },
    } as SaveOrderPosDataEvent;

    // when
    await saveOrderPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing order Id'),
      }),
      expect.anything()
    );
  });

  it('should throw validation error if pos payload is missing', async () => {
    // given
    const event = {
      arguments: {
        orderId: 'order-id',
      },
    } as SaveOrderPosDataEvent;

    // when
    await saveOrderPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
