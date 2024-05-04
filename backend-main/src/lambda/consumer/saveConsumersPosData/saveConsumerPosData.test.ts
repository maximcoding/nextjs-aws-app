import { Context } from 'aws-lambda';

jest.mock('@utils/dynamo-db-client');

const tableName = 'ConsumerPosDataV2';
process.env.TABLE_NAME = tableName;

import { handler as saveConsumersPosData, SaveConsumersPosDataEvent } from './';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { ZodError } from 'zod';

describe('saveConsumerPosData', () => {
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

  const createConsumersFactory = (consumerId: string, amount = 1) =>
    Array(amount).fill({
      id: consumerId,
      phoneNumber: 'irrelevant',
      email: 'irrelevant',
      posType: 'unknown',
      posData: {
        data: 'from',
        pos: true,
      },
      remoteId: 'customer-remote-id',
    });

  it('should save multiple retrieveable pos data for consumer', async () => {
    // given
    const consumerId1 = `consumer-id-${Math.random()}`;
    const consumerId2 = `consumer-id-${Math.random()}`;
    const consumerId3 = `consumer-id-${Math.random()}`;
    const event = {
      arguments: {
        createConsumersWithId: [
          ...createConsumersFactory(consumerId1, 3),
          ...createConsumersFactory(consumerId2, 1),
          ...createConsumersFactory(consumerId3, 5),
        ],
      },
    };

    // when
    await saveConsumersPosData(event, context, callback, client);

    // then
    const [consumer1Data, consumer2Data, consumer3Data] = await Promise.all(
      [consumerId1, consumerId2, consumerId3].map((id) =>
        client
          .query({
            TableName: tableName,
            KeyConditions: {
              consumerId: {
                ComparisonOperator: 'EQ',
                AttributeValueList: [id],
              },
            },
          })
          .promise()
      )
    );

    expect(consumer1Data.Count).toEqual(3);
    expect(consumer2Data.Count).toEqual(1);
    expect(consumer3Data.Count).toEqual(5);
  });

  it('should handle more than 20 requests', async () => {
    // given
    const consumerId1 = `consumer-id-${Math.random()}`;
    const consumerId2 = `consumer-id-${Math.random()}`;
    const consumerId3 = `consumer-id-${Math.random()}`;
    const consumerId4 = `consumer-id-${Math.random()}`;
    const consumerId5 = `consumer-id-${Math.random()}`;
    const consumerId6 = `consumer-id-${Math.random()}`;
    const event = {
      arguments: {
        createConsumersWithId: [
          ...createConsumersFactory(consumerId1, 3),
          ...createConsumersFactory(consumerId2, 4),
          ...createConsumersFactory(consumerId3, 5),
          ...createConsumersFactory(consumerId4, 6),
          ...createConsumersFactory(consumerId5, 7),
          ...createConsumersFactory(consumerId6, 8),
        ],
      },
    };

    // when
    await saveConsumersPosData(event, context, callback, client);

    // then
    const [
      consumer1Data,
      consumer2Data,
      consumer3Data,
      consumer4Data,
      consumer5Data,
      consumer6Data,
    ] = await Promise.all(
      [
        consumerId1,
        consumerId2,
        consumerId3,
        consumerId4,
        consumerId5,
        consumerId6,
      ].map((id) =>
        client
          .query({
            TableName: tableName,
            KeyConditions: {
              consumerId: {
                ComparisonOperator: 'EQ',
                AttributeValueList: [id],
              },
            },
          })
          .promise()
      )
    );

    expect(consumer1Data.Count).toEqual(3);
    expect(consumer2Data.Count).toEqual(4);
    expect(consumer3Data.Count).toEqual(5);
    expect(consumer4Data.Count).toEqual(6);
    expect(consumer5Data.Count).toEqual(7);
    expect(consumer6Data.Count).toEqual(8);
  });

  it('should throw validation error if pos payload is missing', async () => {
    // given
    const event = {} as SaveConsumersPosDataEvent;

    // when
    await saveConsumersPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
