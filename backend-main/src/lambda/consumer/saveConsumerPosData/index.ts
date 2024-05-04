import { Context, Callback } from 'aws-lambda';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';
import { CreateConsumer, ConsumerPosData } from '../validators';
import { fromCreateConsumerToConsumerPosData } from '../mappers';

export type SaveConsumerPosData = {
  arguments: {
    createConsumer: CreateConsumer;
    consumerId: string;
  };
};

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (
  event: SaveConsumerPosData,
  context: Context,
  callback: Callback,
  documentClient?: DocumentClient
): Promise<ConsumerPosData | undefined> => {
  console.log(event, context);

  try {
    if (!TABLE_NAME) {
      throw new Error(`Missing table name: ${TABLE_NAME}`);
    }

    const createOrder = CreateConsumer.parse(event?.arguments?.createConsumer);
    if (!event.arguments?.consumerId) {
      throw new Error('Missing consumer Id');
    }
    const consumerPosData = fromCreateConsumerToConsumerPosData(
      createOrder,
      event.arguments.consumerId,
      new Date()
    );

    const docClient = getClient(documentClient);

    await new Promise((res, rej) => {
      docClient.put(
        {
          TableName: TABLE_NAME,
          Item: consumerPosData,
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

    return consumerPosData;
  } catch (err) {
    console.log('Failed to save consumer pos data: ', err.message);
    callback(err, event);
    return;
  }
};
