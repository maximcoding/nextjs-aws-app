import { Context, Callback } from 'aws-lambda';
import { parseISO } from 'date-fns';
import { getClient, PrismaClient } from '@utils/prisma';
import _isEmpty from 'lodash/isEmpty';
import { SharedAudience, StoreAudience } from '../../validators';
import { safeValidateStoreAudiences } from '../../utils/safeValidateSharedAudiences';

type UpdateStoreAudiencesEvent = {
  arguments?: {
    storeAudiences: StoreAudience[];
    payload: {
      audienceUpdatedAt?: string;
    };
  };
};

export const handler = async (
  event: UpdateStoreAudiencesEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SharedAudience[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    if (
      !event.arguments?.storeAudiences ||
      !event.arguments?.storeAudiences.length
    ) {
      console.log('No store audiences found. Skipped');
      return;
    }

    if (!event.arguments?.payload || _isEmpty(event.arguments?.payload)) {
      console.log('No fields to update found. Skipped');
      return;
    }

    const storeAudiences = safeValidateStoreAudiences(
      event.arguments?.storeAudiences
    );

    const updateDate = event?.arguments?.payload?.audienceUpdatedAt
      ? parseISO(event?.arguments?.payload?.audienceUpdatedAt)
      : null;

    await prisma.storeAudience.updateMany({
      where: {
        id: {
          in: storeAudiences.parsed.map(({ id }) => id),
        },
      },
      data: {
        ...(updateDate
          ? {
              audienceUpdatedAt: updateDate,
            }
          : {}),
      },
    });

    return;
  } catch (err) {
    console.log('Failed to update audiences: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
