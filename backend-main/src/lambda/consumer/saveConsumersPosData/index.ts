import { Context, Callback } from 'aws-lambda';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import _chunk from 'lodash/chunk';
import { CreateConsumerWithId } from '../validators';
import { fromCreateConsumerToConsumerPosData } from '../mappers';
import { z } from 'zod';

export type SaveConsumersPosDataEvent = {
  arguments: {
    createConsumersWithId: CreateConsumerWithId[];
  };
};

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (
  event: SaveConsumersPosDataEvent,
  context: Context,
  callback: Callback,
  documentClient?: DocumentClient
): Promise<undefined> => {
  console.log(event, context);

  try {
    if (!TABLE_NAME) {
      throw new Error(`Missing table name: ${TABLE_NAME}`);
    }

    const createConsumers = z
      .array(CreateConsumerWithId)
      .parse(event?.arguments?.createConsumersWithId);

    const consumersPosData = createConsumers.map((consumerWithId) =>
      fromCreateConsumerToConsumerPosData(
        consumerWithId,
        consumerWithId.id,
        new Date()
      )
    );

    /*
      Single DynamDB request accepts up to 25 items with total size of 14MB. So I've split the orders to groups of 20 (just to be safe)
      src: https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_BatchWriteItem.html
    */
    const chunks = _chunk(consumersPosData, 20);

    const docClient = getClient(documentClient);

    await Promise.all(
      chunks.map(
        (chunk) =>
          new Promise((res, rej) => {
            docClient.batchWrite(
              {
                RequestItems: {
                  [TABLE_NAME]: chunk.map((data) => ({
                    PutRequest: {
                      Item: data,
                    },
                  })),
                },
              },

              // Why callback, not .promise()? Seems like promise() is bugged in version 2 and resolves too soon
              (err, data) => {
                if (err) {
                  rej(err);
                }
                res(data);
              }
            );
          })
      )
    );

    return;
  } catch (err) {
    console.log('Failed to save consumers pos data: ', err.message);
    callback(err, event);
    return;
  }
};
