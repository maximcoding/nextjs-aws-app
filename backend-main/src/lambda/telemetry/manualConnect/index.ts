import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';

import telemetry from '../utils';

import { Store } from '../../store/validators';
import { getManualConnect } from '../utils/mappers';

export const handler = async (
  event: {
    arguments: {
      groupId: string;
    };
    store: Store;
  },
  context: Context,
  _callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log({ event, context });

  const { groupId } = event.arguments;

  const prisma = await getClient(prismaClient);

  const group = await prisma.group.findFirst({
    where: {
      id: groupId,
    },
  });

  if (!group) {
    throw new Error(`Cannot find group with id: "${groupId}"`);
  }

  const payload = getManualConnect({
    group,
    address: event.store.address,
    storeId: event.store.id,
    storeName: event.store.name,
  });

  await telemetry.manualConnect(payload);
};
