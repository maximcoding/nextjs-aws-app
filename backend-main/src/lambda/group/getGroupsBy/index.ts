import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { fromDBGroupToGroup, Group } from '../GroupDTO';

export const handler = async (
  event: {
    arguments: { pageId?: string };
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log(event, context);

  const prisma = await getClient(prismaClient);
  try {
    if (!event.arguments.pageId) {
      throw new Error('Invalid where clause. Missing `pageId` parameter');
    }

    const result = await prisma.group.findMany({
      where: {
        socials: {
          some: {
            socialData: {
              is: {
                pageId: event.arguments.pageId,
              },
            },
          },
        },
      },
      include: {
        stores: true,
      },
    });

    console.log(result);

    return result.map(
      (group) => fromDBGroupToGroup(group, group?.stores) as Group
    );
  } catch (err) {
    console.log('Failed to get groups: ', err.message);
    callback(err, event);
    return;
  }
};
