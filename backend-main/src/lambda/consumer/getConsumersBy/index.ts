import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { Consumer, GetConsumersBy } from '../validators';
import { fromDBConsumerToConsumer } from '../mappers';
import { Paginated } from '../../types';

const DEFAULT_LIMIT = 100;

export const handler = async (
  event: {
    arguments: GetConsumersBy;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Paginated<Consumer> | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { storeId, createDate, cursor, paginate, limit } =
      GetConsumersBy.parse(event.arguments);

    const parsedLimit =
      typeof limit === 'number' ? limit : parseInt(limit || '');

    const validatedLimit = Number.isNaN(parsedLimit)
      ? DEFAULT_LIMIT
      : parsedLimit;

    const prisma = await getClient(prismaClient);

    const consumers = await prisma.consumer.findMany({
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
        ...(storeId
          ? {
              orders: {
                some: {
                  storeId,
                },
              },
            }
          : {}),
        ...(createDate
          ? {
              createdAt: {
                gt: createDate,
              },
            }
          : {}),
      },
    });

    if (!consumers) {
      console.log(`Consumers not found! (${event.arguments})`);
      throw new Error('Consumers not found');
    }

    console.log('Consumers found: ', consumers.length);

    const shouldReturnCursor = paginate && consumers.length >= validatedLimit;

    console.log('Should return next cursor: ', shouldReturnCursor);

    return {
      elements: consumers.map(fromDBConsumerToConsumer),
      ...(shouldReturnCursor
        ? { cursor: consumers.at(-1)?.id }
        : { cursor: false }),
      limit: validatedLimit,
    };
  } catch (err) {
    console.log('Failed to find consumers: ', err.message);
    callback(err, event);
  }
};
