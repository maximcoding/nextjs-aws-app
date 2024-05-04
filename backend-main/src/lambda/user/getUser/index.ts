import { getClient, PrismaClient } from '@utils/prisma';
import { Callback, Context } from 'aws-lambda';
import { fromDBUserToUserWithGroups } from '../mappers';
import { UserWithGroups } from '../validators';

type AppSyncEvent = {
  identity?: {
    sub?: string;
    claims?: {
      sub?: string;
    };
  };
};

export const handler = async (
  event: AppSyncEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<void | UserWithGroups> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const cognitoId = event?.identity?.sub || event?.identity?.claims?.sub;

    const prisma = await getClient(prismaClient);

    if (!cognitoId) {
      throw new Error('Missing parameter: cognitoId');
    }

    const user = await prisma.user.findUnique({
      where: {
        cognitoId,
      },
      include: {
        groups: {
          where: {
            deleted: false,
          },
          include: {
            stores: {
              where: {
                deleted: false,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new Error('Failed to get user');
    }

    console.log(JSON.stringify(user));

    return fromDBUserToUserWithGroups(user);
  } catch (err) {
    console.error('Getting user failed with an error: ', err.message);

    callback(err, null);
  }
};
