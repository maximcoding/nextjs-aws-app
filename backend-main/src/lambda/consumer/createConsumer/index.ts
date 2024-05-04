import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import {
  createUnspecifiedConsumer,
  upsertConsumer,
} from '@utils/consumer-helpers';
import { CreateConsumer, Consumer } from '../validators';
import { fromDBConsumerToConsumer } from '../mappers';
import { StoreLocation } from '../../store/validators';

export type CreateConsumerEvent = {
  arguments: {
    consumer: CreateConsumer;
    address: StoreLocation;
  };
};

export const handler = async (
  event: CreateConsumerEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Consumer | null | void> => {
  console.log(event, context);

  try {
    const createConsumer = CreateConsumer.parse(event.arguments?.consumer);
    const address = StoreLocation.parse(event.arguments?.address);

    const prisma = await getClient(prismaClient);

    if (!createConsumer.email && !createConsumer.phoneNumber) {
      const unspecifiedConsumer = await createUnspecifiedConsumer(
        createConsumer,
        address,
        prisma
      );

      if (!unspecifiedConsumer) {
        console.log(
          'Consumer is missing email, phone number, first and last names!'
        );
        return null;
      }

      return fromDBConsumerToConsumer(unspecifiedConsumer);
    }

    const consumer = await upsertConsumer(createConsumer, address, prisma);

    return fromDBConsumerToConsumer(consumer);
  } catch (err) {
    console.log('Failed to create consumer: ', err.message);
    callback(err, event);
  }
};
