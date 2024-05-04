import { Context, Callback } from 'aws-lambda';
import { parseISO } from 'date-fns';
import { getClient, PrismaClient } from '@utils/prisma';
import _isEmpty from 'lodash/isEmpty';
import { SharedAudience } from '../../validators';
import { safeValidateSharedAudiences } from '../../utils/safeValidateSharedAudiences';

type UpdateSharedAudiencesEvent = {
  arguments?: {
    sharedAudiences: SharedAudience[];
    payload: {
      audienceUpdatedAt?: string;
    };
  };
};

export const handler = async (
  event: UpdateSharedAudiencesEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SharedAudience[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    if (
      !event.arguments?.sharedAudiences ||
      !event.arguments?.sharedAudiences.length
    ) {
      console.log('No shared audiences found. Skipped');
      return;
    }

    if (!event.arguments?.payload || _isEmpty(event.arguments?.payload)) {
      console.log('No shared audiences found. Skipped');
      return;
    }

    const sharedAudiences = safeValidateSharedAudiences(
      event.arguments?.sharedAudiences
    );

    const updateDate = event?.arguments?.payload?.audienceUpdatedAt
      ? parseISO(event?.arguments?.payload?.audienceUpdatedAt)
      : null;

    await prisma.sharedAudience.updateMany({
      where: {
        id: {
          in: sharedAudiences.parsed.map(({ id }) => id),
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
