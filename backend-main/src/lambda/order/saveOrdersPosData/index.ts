import { Context, Callback } from 'aws-lambda';
import { z } from 'zod';
import _chunk from 'lodash/chunk';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { CreateOrderWithId } from '../validators';
import { fromCreateOrderToOrderPosData } from '../mappers';

export type SaveOrdersPosDataEvent = {
  arguments: {
    createOrdersWithId: CreateOrderWithId[];
  };
};

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (
  event: SaveOrdersPosDataEvent,
  context: Context,
  callback: Callback,
  documentClient?: DocumentClient
): Promise<undefined> => {
  console.log(event, context);

  try {
    if (!TABLE_NAME) {
      throw new Error(`Missing table name: ${TABLE_NAME}`);
    }
    const createOrders = z
      .array(CreateOrderWithId)
      .parse(event?.arguments?.createOrdersWithId);

    const ordersPosData = createOrders.map((orderWithId) =>
      fromCreateOrderToOrderPosData(orderWithId, orderWithId.id, new Date())
    );

    /*
      Single DynamoDB request accepts up to 25 items with total size of 14MB. So I've split the orders to groups of 20 (just to be safe)
      src: https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_BatchWriteItem.html
    */
    const chunks = _chunk(ordersPosData, 20);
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
    console.log('Failed to save order pos data: ', err.message);
    callback(err, event);
    return;
  }
};
