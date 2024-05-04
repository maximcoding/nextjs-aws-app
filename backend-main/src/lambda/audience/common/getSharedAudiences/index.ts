import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { SharedAudience } from '../../validators';
import { fromDBSharedAudiencetoSharedAudienceDTO } from '../../mappers';
import { parseISO } from 'date-fns';

type GetSharedAudiencesEvent = {
  arguments?: {
    audienceUpdatedAt?: string;
  };
};

export const handler = async (
  event: GetSharedAudiencesEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SharedAudience[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const updateDate = event?.arguments?.audienceUpdatedAt
      ? parseISO(event?.arguments?.audienceUpdatedAt)
      : null;

    const sharedAudiences = await prisma.sharedAudience.findMany({
      where: {
        ...(updateDate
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
          : {}),
      },
    });

    console.log(sharedAudiences);

    return sharedAudiences.map((sharedAudience) =>
      fromDBSharedAudiencetoSharedAudienceDTO(sharedAudience)
    );
  } catch (err) {
    console.log('Failed to find audiences: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
