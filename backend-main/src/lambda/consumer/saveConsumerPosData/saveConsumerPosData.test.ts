import { Context } from 'aws-lambda';

jest.mock('@utils/dynamo-db-client');

const tableName = 'ConsumerPosDataV2';
process.env.TABLE_NAME = tableName;

import { handler as saveConsumerPosData, SaveConsumerPosData } from './';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { CreateConsumer } from '../validators';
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

  it('should return pos data for consumer', async () => {
    // given
    const event = {
      arguments: {
        createConsumer: {
          phoneNumber: 'irrelevant',
          email: 'irrelevant',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          remoteId: 'customer-remote-id',
        },
        consumerId: `consumer-id-${Math.random()}`,
      },
    };
    // when
    const result = await saveConsumerPosData(event, context, callback, client);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        consumerId: event.arguments.consumerId,
        type: 'unknown',
        data: {
          data: 'from',
          pos: true,
        },
      })
    );
  });

  it('should save retrieveable pos data for consumer', async () => {
    // given
    const event = {
      arguments: {
        createConsumer: {
          phoneNumber: 'irrelevant',
          email: 'irrelevant',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          remoteId: 'customer-remote-id',
        },
        consumerId: `consumer-id-${Math.random()}`,
      },
    };

    // when
    await saveConsumerPosData(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          consumerId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [event.arguments.consumerId],
          },
        },
      })
      .promise();

    expect(data.Items).toEqual(
      expect.arrayContaining([
        {
          consumerId: event.arguments.consumerId,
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

  it('should save retrieveable pos data for the already existing consumer', async () => {
    // given
    const consumerId = `consumer-id-${Math.random()}`;
    await client
      .put({
        TableName: tableName,
        Item: {
          consumerId,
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
        createConsumer: {
          phoneNumber: 'irrelevant',
          email: 'irrelevant',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          remoteId: 'customer-remote-id',
        },
        consumerId,
      },
    };

    // when
    await saveConsumerPosData(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          consumerId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [consumerId],
          },
        },
      })
      .promise();

    expect(data.Count).toEqual(2);
  });

  it('should throw error if consumerId is missing', async () => {
    // given
    const event = {
      arguments: {
        createConsumer: {
          phoneNumber: 'irrelevant',
          email: 'irrelevant',
          posType: 'unknown',
          posData: {
            data: 'from',
            pos: true,
          },
          remoteId: 'customer-remote-id',
        } as CreateConsumer,
      },
    } as SaveConsumerPosData;

    // when
    await saveConsumerPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing consumer Id'),
      }),
      expect.anything()
    );
  });

  it('should throw validation error if pos payload is missing', async () => {
    // given
    const event = {
      arguments: {
        consumerId: 'consumer-id',
      },
    } as SaveConsumerPosData;

    // when
    await saveConsumerPosData(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
