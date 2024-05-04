import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { GetStoreByLocation, Store } from '../validators';
import { fromDBStoreToStoreDTO } from '../mappers';

export const handler = async (
  event: {
    arguments: GetStoreByLocation;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void> => {
  console.log(event, context);

  try {
    GetStoreByLocation.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const store = await prisma.store.findFirst({
      where: {
        pos: {
          is: {
            posData: {
              is: {
                locationId: event.arguments.locationId,
              },
            },
          },
        },
      },
    });

    if (!store || !store.pos) {
      throw new Error(
        `Store with POS for location not found! (${event.arguments.locationId})`
      );
    }

    return fromDBStoreToStoreDTO(store);
  } catch (err) {
    console.log(
      'Getting store with POS by location failed with an error: ',
      err.message
    );
    callback(err, event);
    return;
  }
};
