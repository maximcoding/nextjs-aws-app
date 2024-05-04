import { getClient, PrismaClient, UserStatus } from '@utils/prisma';
import { Callback, Context } from 'aws-lambda';

export type AppSyncEvent = {
  identity: {
    sub: string;
  };
};

export const handler = async (
  event: AppSyncEvent,
  callback: Callback,
  context: Context,
  prismaClient?: PrismaClient
): Promise<{ deleted: true } | void> => {
  try {
    const prisma = await getClient(prismaClient);

    if (!event?.identity?.sub) {
      throw new Error('Missing cognito id');
    }

    const { identity } = event;

    const id = identity?.sub;

    await prisma.user.update({
      data: {
        status: UserStatus.deleted,
      },
      where: {
        cognitoId: id,
      },
    });

    return { deleted: true };
  } catch (err) {
    console.log('Deleting user failed with an error: ', err.message);
    callback(err, event);
    return;
  }
};
