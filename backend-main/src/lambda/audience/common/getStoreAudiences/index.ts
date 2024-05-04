import { Context, Callback } from 'aws-lambda';
import { parseISO } from 'date-fns';
import { getClient, PrismaClient } from '@utils/prisma';
import { GetStoreAudiences, StoreAudience } from '../../validators';
import { fromDBStoreAudiencetoStoreAudienceDTO } from '../../mappers';
import { Paginated } from '../../../types';

const DEFAULT_LIMIT = 50;

type GetStoreAudiencesEvent = {
  arguments?: GetStoreAudiences;
};

export const handler = async (
  event: GetStoreAudiencesEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Paginated<StoreAudience> | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { audienceUpdatedAt, cursor, paginate, limit, storeId } =
      GetStoreAudiences.parse(event.arguments);

    const updateDate = audienceUpdatedAt ? parseISO(audienceUpdatedAt) : null;

    const parsedLimit = parseInt(limit || '');

    const validatedLimit = Number.isNaN(parsedLimit)
      ? DEFAULT_LIMIT
      : parsedLimit;

    const prisma = await getClient(prismaClient);

    const storeAudiences = await prisma.storeAudience.findMany({
      where: {
        AND: [
          storeId
            ? {
                storeId,
              }
            : {},
          updateDate
            ? {
                OR: [
                  {
                    audienceUpdatedAt: {
                      lt: updateDate,
                    },
                  },
                  {
                    audienceUpdatedAt: updateDate,
                  },
                  {
                    audienceUpdatedAt: {
                      isSet: false,
                    },
                  },
                ],
              }
            : {},
        ],
      },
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
      ...(paginate
        ? {
            take: validatedLimit,
          }
        : {}),
    });

    const shouldReturnCursor =
      paginate && storeAudiences.length >= validatedLimit;

    return {
      elements: storeAudiences.map((storeAudience) =>
        fromDBStoreAudiencetoStoreAudienceDTO(storeAudience)
      ),
      limit: validatedLimit,
      ...(shouldReturnCursor
        ? { cursor: storeAudiences.at(-1)?.id }
        : { cursor: false }),
    };
  } catch (err) {
    console.log('Failed to find audiences: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
