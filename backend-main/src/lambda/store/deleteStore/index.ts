import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { ErrorCode } from '@utils/errors';
import { GraphQLEvent } from '../../types';

export type DeleteStoreEvent = GraphQLEvent<{ storeId: string }>;

export const handler = async (
  event: DeleteStoreEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<{ deleted: boolean } | void> => {
  console.log(event, context);

  try {
    const prisma = await getClient(prismaClient);
    if (!event.arguments?.storeId) {
      console.log('Store id not found!');
      throw new Error('Missing parameters: store id');
    }

    if (!event.identity.claims.sub) {
      throw new Error('Missing parameter: identity');
    }
    const store = await prisma.store.findFirst({
      where: {
        id: event.arguments?.storeId,
        group: {
          owner: {
            cognitoId: event.identity.claims.sub,
          },
        },
      },
      include: {
        group: true,
      },
    });

    if (!store) {
      console.log(`Store not found! (${event.arguments?.storeId})`);
      throw new Error(ErrorCode.STORE_DELETE_FAILED__STORE_NOT_FOUND);
    }

    const activeCampaigns = await prisma.campaign.findMany({
      where: {
        storeId: store.id,
        status: 'active',
      },
    });

    if (activeCampaigns.length > 0) {
      console.log('Running campaigns found!');
      throw new Error(ErrorCode.STORE_DELETE_FAILED__RUNNING_CAMPAIGNS);
    }

    await prisma.store.delete({
      where: {
        id: store.id,
      },
    });

    return { deleted: true };
  } catch (err) {
    console.log('Failed to find store: ', err.message);
    callback(err, event);
  }
};
