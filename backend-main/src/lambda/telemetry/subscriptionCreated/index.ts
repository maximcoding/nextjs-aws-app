import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';

import telemetry from '../utils';

import { Campaign } from '../../campaign/validators';
import { getSubscriptionCreated } from '../utils/mappers';

export const handler = async (
  event: {
    arguments: {
      campaign: Campaign;
      serviceFee: string;
      budget: string;
      status: string;
      subscriptionId: string;
    };
  },
  context: Context,
  _callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log({ event, context });

  const { budget, campaign, serviceFee, status, subscriptionId } =
    event.arguments;

  const prisma = await getClient(prismaClient);
  const store = await prisma.store.findFirst({
    where: { id: campaign.storeId },
    include: {
      group: true,
    },
  });

  if (!store) {
    throw new Error(`Cannot find store with id: "${campaign.storeId}"`);
  }

  const user = await prisma.user.findFirst({
    where: {
      id: store.group.ownerId,
    },
  });

  if (!user) {
    throw new Error(`Cannot find user with id: "${store.group.ownerId}"`);
  }

  const payload = getSubscriptionCreated({
    budget,
    campaign,
    serviceFee,
    subscriptionId,
    status,
    user,
  });

  await telemetry.subscriptionCreated(payload);
};
