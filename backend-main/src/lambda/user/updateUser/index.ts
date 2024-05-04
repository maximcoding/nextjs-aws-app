import { getClient, PrismaClient } from '@utils/prisma';
import { Callback, Context } from 'aws-lambda';

import { UpdateUser, User } from '../validators';

export type AppSyncEvent = {
  identity: {
    sub: string;
  };
  arguments?: {
    updateUser: UpdateUser;
  };
  updateUser?: {
    Payload: UpdateUser;
  };
};

export const handler = async (
  event: AppSyncEvent,
  callback: Callback,
  context: Context,
  prismaClient?: PrismaClient
): Promise<User | undefined> => {
  try {
    const updateUser = event.arguments?.updateUser || event.updateUser?.Payload;

    const prisma = await getClient(prismaClient);

    UpdateUser.parse(updateUser);

    if (!event?.identity?.sub) {
      throw new Error('Missing cognito id');
    }

    const { identity } = event;

    const id = identity?.sub;
    const user = await prisma.user.update({
      data: {
        ...updateUser,
        updatedAt: new Date().toISOString(),
      },
      where: {
        cognitoId: id,
      },
    });
    return user;
  } catch (err) {
    console.log('Update user error: ', err.message);
    callback(err, event);
    return;
  }
};
