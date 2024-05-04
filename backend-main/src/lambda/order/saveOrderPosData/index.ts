import { Context, Callback } from 'aws-lambda';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { CreateOrder, OrderPosData } from '../validators';
import { fromCreateOrderToOrderPosData } from '../mappers';

export type SaveOrderPosDataEvent = {
  arguments: {
    createOrder: CreateOrder;
    orderId: string;
  };
};

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (
  event: SaveOrderPosDataEvent,
  context: Context,
  callback: Callback,
  documentClient?: DocumentClient
): Promise<OrderPosData | undefined> => {
  console.log(event, context);

  try {
    if (!TABLE_NAME) {
      throw new Error(`Missing table name: ${TABLE_NAME}`);
    }

    const createOrder = CreateOrder.parse(event?.arguments?.createOrder);
    if (!event.arguments?.orderId) {
      throw new Error('Missing order Id');
    }
    const orderPosData = fromCreateOrderToOrderPosData(
      createOrder,
      event.arguments.orderId,
      new Date()
    );
    const docClient = getClient(documentClient);

    await new Promise((res, rej) => {
      docClient.put(
        {
          TableName: TABLE_NAME,
          Item: orderPosData,
        },
        // Why callback, not .promise()? Seems like promise() is bugged in version 2 and resolves too soon
        (err, data) => {
          if (err) {
            rej(err);
          }
          res(data);
        }
      );
    });
    return orderPosData;
  } catch (err) {
    console.log('Failed to save order pos data: ', err.message);
    callback(err, event);
    return;
  }
};
