import { GetStoresBy, Store } from '../validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { Paginated } from '../../types';
import { fromDBStoreToStoreDTO } from '../mappers';
import { parseISO } from 'date-fns';

const DEFAULT_LIMIT = 100;

export const handler = async (
  event:
    | {
        arguments?: GetStoresBy;
      }
    | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Paginated<Store> | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    if (!event?.arguments) {
      throw new Error('Missing arguments');
    }

    const {
      posType,
      cursor,
      paginate,
      limit,
      audienceUpdateDate,
      groupId,
      isManuallyConnected,
    } = GetStoresBy.parse(event.arguments);

    const parsedLimit =
      typeof limit === 'number' ? limit : parseInt(limit || '');

    const validatedLimit = Number.isNaN(parsedLimit)
      ? DEFAULT_LIMIT
      : parsedLimit;

    const lastAudienceUpdateDate = audienceUpdateDate
      ? parseISO(audienceUpdateDate)
      : null;

    const prisma = await getClient(prismaClient);

    const posQuery =
      posType || isManuallyConnected !== undefined
        ? {
            pos: {
              is: {
                ...(posType ? { type: posType } : {}),
                ...(isManuallyConnected !== undefined
                  ? { isManuallyConnected }
                  : {}),
              },
            },
          }
        : {};

    const stores = await prisma.store.findMany({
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
        ...(lastAudienceUpdateDate
          ? {
              OR: [
                {
                  audiences: {
                    some: {
                      audienceUpdatedAt: {
                        lt: lastAudienceUpdateDate,
                      },
                    },
                  },
                },
                {
                  audiences: {
                    some: {
                      audienceUpdatedAt: null,
                    },
                  },
                },
                {
                  audiences: {
                    some: {
                      audienceUpdatedAt: {
                        isSet: false,
                      },
                    },
                  },
                },
              ],
            }
          : {}),

        ...posQuery,

        ...(groupId
          ? {
              groupId,
            }
          : {}),
      },
    });

    if (!stores) {
      throw new Error('Stores not found!');
    }

    // when result count is the same as limit we need to return cursor to check if there is something more on next batch
    const shouldReturnCursor = paginate && stores.length >= validatedLimit;

    return {
      elements: stores.map(fromDBStoreToStoreDTO),
      ...(shouldReturnCursor
        ? { cursor: stores.at(-1)?.id }
        : { cursor: false }),
      limit: validatedLimit,
    };
  } catch (error) {
    console.log('Getting stores by failed with an error: ', error.message);
    callback(error, null);
  }
};
