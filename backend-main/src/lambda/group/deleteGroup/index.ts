import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { fromDBGroupToGroup, Group } from '../GroupDTO';
import { GraphQLEvent } from '../../types';
import { ErrorCode } from '@utils/errors';

type Event = GraphQLEvent<{ id: string }>;

export const handler = async (
  event: Event,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Group | void> => {
  console.log({ event, context });
  try {
    const prisma = await getClient(prismaClient);

    const group = await prisma.group.findUnique({
      where: { id: event.arguments.id },
      include: { stores: true },
    });

    if (!group) {
      throw new Error(ErrorCode.DELETE_GROUP_DOES_NOT_EXISTS);
    }

    const storesIds = group.stores.map((store) => store.id);

    const runningCampaigns = await prisma.campaign.count({
      where: { status: 'active', storeId: { in: storesIds } },
    });

    if (runningCampaigns > 0) {
      throw new Error(ErrorCode.DELETE_GROUP_RUNNING_CAMPAIGN);
    }

    const result = await prisma.group.delete({
      where: {
        id: event.arguments.id,
      },
      include: {
        stores: true,
        content: true,
      },
    });

    return fromDBGroupToGroup(result, result?.stores);
  } catch (err) {
    console.error('Failed to delete group: ', err.message);
    callback(err, event);
  }
};
