import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { fromDBGroupToGroup, Group } from '../GroupDTO';

type UpdateGroup = Partial<
  Omit<Group, 'socials' | 'stores' | 'updatedAt' | 'createdAt' | 'id'>
>;

export const handler = async (
  event: {
    arguments: {
      update: UpdateGroup;
      id: string;
    };
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Group | void> => {
  console.log({ event, context });
  try {
    const prisma = await getClient(prismaClient);

    const result = await prisma.group.update({
      where: {
        id: event.arguments.id,
      },
      data: {
        ...event.arguments.update,
      },
      include: {
        stores: true,
      },
    });

    return fromDBGroupToGroup(result, result?.stores);
  } catch (err) {
    console.error('Failed to get group: ', err.message);
    callback(err, event);
  }
};
