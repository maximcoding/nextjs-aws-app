import { GetSocial, Social } from '../../validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';

export const handler = async (
  event: {
    arguments: GetSocial;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Social | void> => {
  console.log(event, context);

  try {
    const { groupId, socialId } = GetSocial.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const group = await prisma.group.findUnique({
      where: {
        id: groupId,
      },
    });

    if (!group) {
      throw new Error(`Group with id: '${groupId}' not found!`);
    }

    const social = group.socials.find(({ id }) => socialId === id);

    if (!social) {
      throw new Error(
        `Social with id: '${socialId}' for group with id: '${group.id}' not found!`
      );
    }

    return social;
  } catch (error) {
    console.log('Getting social failed with an error: ', error.message);
    callback(error, event);
  }
};
