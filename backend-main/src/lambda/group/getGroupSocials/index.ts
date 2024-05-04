import { GetGroupSocials } from '../validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { Social } from '../../social/validators';
import { fromDBGroupToGroupSocialsDTO } from '../mappers';

export type GetGroupSocialsEvent = {
  arguments: GetGroupSocials;
};

export const handler = async (
  event: GetGroupSocialsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Record<string, Social | null> | void> => {
  console.log(event, context);

  try {
    GetGroupSocials.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const group = await prisma.group.findUnique({
      where: {
        id: event.arguments.groupId,
      },
    });

    if (!group) {
      console.log(
        'Could not find group for provided ID: ',
        event.arguments.groupId
      );
      throw new Error('Group not found');
    }

    return fromDBGroupToGroupSocialsDTO(group);
  } catch (error) {
    console.log('Failed to get group socials: ', error.message);
    callback(error, event);
  }
};
