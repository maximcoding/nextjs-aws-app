import ObjectID from 'bson-objectid';
import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { CreateStore, Store } from '../validators';
import { fromDBStoreToStoreDTO } from '../mappers';

export const handler = async (
  event:
    | {
        arguments?: CreateStore;
      }
    | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { groupId, currency, businessName, country } = CreateStore.parse(
      event?.arguments
    );

    const prisma = await getClient(prismaClient);

    const storeId = new ObjectID().toHexString();

    await prisma.group.update({
      data: {
        businessName,
        stores: {
          create: {
            id: storeId,
            currency,
            country,
            name: businessName,
          },
        },
      },
      where: {
        id: groupId,
      },
    });

    const createdStore = await prisma.store.findUnique({
      where: {
        id: storeId,
      },
    });

    if (!createdStore) {
      throw new Error(`Cannot find freshly created store with ID: ${storeId}`);
    }

    return fromDBStoreToStoreDTO(createdStore);
  } catch (err) {
    console.log('Failed to create new store: ', err.message);
    callback(err, null);
  }
};
