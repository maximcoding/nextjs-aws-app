import { getClient, PrismaClient } from '@utils/prisma';
import { Callback, Context } from 'aws-lambda';
import { GraphQLEvent } from '../../types';
import { fromDBStoreToStoreDTO } from '../mappers';

type GetStoresEvent = GraphQLEvent<{ groupId: string }>;

export const handler = async (
  event: GetStoresEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  const prisma = await getClient(prismaClient);

  try {
    const stores = await prisma.store.findMany({
      where: {
        groupId: event.arguments.groupId,
      },
    });

    return stores.map(fromDBStoreToStoreDTO);
  } catch (error) {
    console.log('Failed to get stores: ', error.message);
    callback(error, event);
    return;
  }
};
