import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient, Consumer as DBConsumer } from '@utils/prisma';
import {
  createUnspecifiedConsumer,
  upsertConsumer,
} from '@utils/consumer-helpers';
import { CreateConsumer, Consumer } from '../validators';
import { fromDBConsumerToConsumer } from '../mappers';
import { StoreLocation } from '../../store/validators';

export type CreateConsumersEvent = {
  arguments: {
    consumers: CreateConsumer[];
    address: StoreLocation;
  };
};

export const handler = async (
  event: CreateConsumersEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Consumer[] | undefined> => {
  console.log(event, context);

  try {
    if (!event?.arguments?.consumers) {
      throw new Error('Missing consumers list');
    }

    const createConsumers = event.arguments.consumers.map((consumer) =>
      CreateConsumer.parse(consumer)
    );

    const address = StoreLocation.parse(event.arguments.address);

    const prisma = await getClient(prismaClient);

    const consumersResult: Array<DBConsumer | null> = await prisma.$transaction(
      async (tx) => {
        return Promise.all(
          createConsumers.map(async (consumer) => {
            if (!consumer.email && !consumer.phoneNumber) {
              return createUnspecifiedConsumer(consumer, address, tx);
            }

            return upsertConsumer(consumer, address, tx);
          })
        );
      }
    );

    return consumersResult
      .filter((consumer): consumer is DBConsumer => Boolean(consumer))
      .map(fromDBConsumerToConsumer);
  } catch (err) {
    console.log('Failed to create consumers: ', err.message);
    callback(err, event);
    return;
  }
};
