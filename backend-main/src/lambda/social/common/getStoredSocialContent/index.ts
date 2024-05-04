import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { GetStoredSocialContent, SocialContent } from '../../validators';
import { fromDBContentToSocialContent } from '../../mappers';

export const handler = async (
  event: {
    arguments: GetStoredSocialContent;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SocialContent[] | void> => {
  console.log(event, context);

  try {
    GetStoredSocialContent.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const remoteIdWhereCondition = event.arguments?.contentRemoteIds
      ? {
          remoteId: {
            in: event.arguments?.contentRemoteIds,
          },
        }
      : {};

    const content = await prisma.content.findMany({
      where: {
        groupId: event.arguments.groupId,
        ...remoteIdWhereCondition,
      },
    });

    return content.map(fromDBContentToSocialContent);
  } catch (error) {
    console.log('Failed to get stored social content: ', error.message);
    callback(error, event);
    return;
  }
};
