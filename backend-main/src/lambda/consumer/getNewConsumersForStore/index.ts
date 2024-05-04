import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import _uniq from 'lodash/uniq';
import { Consumer, GetNewConsumersForStore } from '../validators';
import { fromDBConsumerToConsumer } from '../mappers';
import { Paginated } from '../../types';

const DEFAULT_LIMIT = 100;

const checkIfConsumerHasPreviousStoreOrders = async ({
  consumerId,
  storeId,
  createDate,
  prisma,
}: {
  consumerId: string;
  storeId: string;
  createDate: Date;
  prisma: PrismaClient;
}): Promise<string | null> => {
  try {
    const previousStoreOrdersCount = await prisma.order.count({
      where: {
        consumerId,
        storeId,
        createdAt: {
          lt: createDate,
        },
      },
    });

    return previousStoreOrdersCount === 0 ? consumerId : null;
  } catch (error) {
    console.error('Failed to check if consumer has previous orders in store');

    return null;
  }
};

export const handler = async (
  event: {
    arguments: GetNewConsumersForStore;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Paginated<Consumer> | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { storeId, createDate, cursor, paginate, limit } =
      GetNewConsumersForStore.parse(event.arguments);

    const parsedLimit =
      typeof limit === 'number' ? limit : parseInt(limit || '');

    const validatedLimit = Number.isNaN(parsedLimit)
      ? DEFAULT_LIMIT
      : parsedLimit;

    const prisma = await getClient(prismaClient);

    const storeOrders = await prisma.order.findMany({
      ...(paginate
        ? {
            take: validatedLimit,
          }
        : {}),

      ...(typeof cursor === 'string'
        ? {
            cursor: {
              id: cursor,
            },
            skip: 1,
          }
        : {}),

      orderBy: {
        createdAt: 'asc',
      },

      where: {
        storeId,
        createdAt: {
          gt: createDate,
        },
      },
    });

    if (!storeOrders) {
      throw new Error('Finding orders failed');
    }

    console.log('Found store orders: ', storeOrders.length);

    const storeOrdersConsumers = storeOrders
      .map(({ consumerId }) => consumerId)
      .filter((consumerId): consumerId is string => Boolean(consumerId));

    console.log('Found store orders consumers: ', storeOrdersConsumers.length);

    const uniqueStoreOrdersConsumers = _uniq(storeOrdersConsumers);

    console.log(
      'Unique store order consumers: ',
      uniqueStoreOrdersConsumers.length
    );

    const consumersWithoutPreviousOrdersInStore = await Promise.all(
      uniqueStoreOrdersConsumers.map((consumerId) =>
        checkIfConsumerHasPreviousStoreOrders({
          storeId,
          createDate,
          consumerId,
          prisma,
        })
      )
    );

    const newConsumersIds = consumersWithoutPreviousOrdersInStore.filter(
      (consumerId): consumerId is string => Boolean(consumerId)
    );

    console.log('New consumers: ', newConsumersIds.length);

    const consumers = await prisma.consumer.findMany({
      where: {
        id: { in: newConsumersIds },
      },
    });

    if (!consumers) {
      throw new Error('Consumers not found');
    }

    console.log(
      'Consumers found: ',
      consumers.map((consumer) => consumer.id)
    );

    const shouldReturnCursor = paginate && storeOrders.length >= validatedLimit;

    console.log('Should return cursor: ', shouldReturnCursor);

    return {
      elements: consumers.map(fromDBConsumerToConsumer),
      ...(shouldReturnCursor
        ? { cursor: storeOrders.at(-1)?.id }
        : { cursor: false }),
      limit: validatedLimit,
    };
  } catch (err) {
    console.error('Failed to find consumers: ', err.message);
    callback(err, event);
  }
};
