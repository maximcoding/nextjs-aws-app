import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { Store } from '../validators';
import { fromDBStoreToStoreDTO } from '../mappers';
import { ErrorCode } from '@utils/errors';

export type GetStoreEvent = {
  arguments: {
    id: string;
  };
};

export const handler = async (
  event: GetStoreEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void> => {
  console.log(event, context);

  try {
    const prisma = await getClient(prismaClient);
    if (!event.arguments?.id) {
      console.log(`Store id not found! (${event.arguments?.id})`);
      throw new Error('Missing parameters: store id');
    }

    const store = await prisma.store.findUnique({
      where: {
        id: event.arguments?.id,
      },
      include: {
        group: true,
      },
    });

    if (!store) {
      console.log(`Store not found! (${event.arguments?.id})`);
      throw new Error(ErrorCode.STORE_NOT_FOUND);
    }

    return fromDBStoreToStoreDTO(store);
  } catch (err) {
    console.log('Failed to find store: ', err.message);
    callback(err, event);
  }
};
