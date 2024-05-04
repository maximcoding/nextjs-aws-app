import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { AddFacebookToken } from '../../social/SocialDTO';
import { Group, fromDBGroupToGroup } from '../GroupDTO';

export const handler = async (
  event: {
    input: AddFacebookToken;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Group | undefined> => {
  console.log(event, context);
  try {
    const prisma = await getClient(prismaClient);

    const result = await prisma.group.create({
      data: {
        owner: {
          connect: {
            cognitoId: event.input.userCognitoId,
          },
        },
      },
      include: {
        stores: true,
      },
    });

    return fromDBGroupToGroup(result, result.stores);
  } catch (err) {
    console.log('Failed to create group: ', err.message);
    callback(err, event);
    return;
  }
};
