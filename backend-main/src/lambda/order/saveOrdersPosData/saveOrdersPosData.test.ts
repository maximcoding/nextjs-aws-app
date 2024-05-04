import { OrderConversion } from '@utils/prisma';
import { Context } from 'aws-lambda';

jest.mock('@utils/dynamo-db-client');

const tableName = 'OrderPosDataV2';
process.env.TABLE_NAME = tableName;

import { handler as saveOrdersPosData, SaveOrdersPosDataEvent } from '.';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { ZodError } from 'zod';
import { CreateOrderWithId } from '../validators';

describe('saveOrdersPosData', () => {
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

  const createOrderFactory = (orderId: string): CreateOrderWithId => ({
    id: orderId,
    storeId: 'store-id',
    consumerRemoteId: 'consumer-id',
    posType: 'unknown',
    posData: {
      data: 'from',
      pos: true,
    },
    price: '12000',
    currency: 'USD',
    remoteId: 'order-remote-id',
    createTime: new Date('2022-12-17'),
    conversion: OrderConversion.new,
  });

  it('should save multiple retrieveable pos data for orders', async () => {
    // given
    const orderId1 = `order-id-${Math.random()}`;
    const orderId2 = `order-id-${Math.random()}`;
    const orderId3 = `order-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrdersWithId: [
          createOrderFactory(orderId1),
          createOrderFactory(orderId2),
          createOrderFactory(orderId3),
        ],
      },
    };

    // when
    await saveOrdersPosData(event, context, callback, client);

    // then
    const [order1Data, order2Data, order3Data] = await Promise.all(
      [orderId1, orderId2, orderId3].map((id) =>
        client
          .query({
            TableName: tableName,
            KeyConditions: {
              orderId: {
                ComparisonOperator: 'EQ',
                AttributeValueList: [id],
              },
            },
          })
          .promise()
      )
    );

    expect(order1Data.Count).toEqual(1);
    expect(order2Data.Count).toEqual(1);
    expect(order3Data.Count).toEqual(1);
  });

  it('should handle more than 20 requests', async () => {
    // given
    const orderId = `order-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrdersWithId: Array(30).fill(orderId).map(createOrderFactory),
      },
    };

    // when
    await saveOrdersPosData(event, context, callback, client);

    // then
    const results = await client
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

    expect(results.Count).toEqual(30);
  });

  it('should throw validation error if pos payload is missing', async () => {
    // given
    const event = {} as SaveOrdersPosDataEvent;

    // when
    await saveOrdersPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
