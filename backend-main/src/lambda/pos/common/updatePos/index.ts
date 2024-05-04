import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { PosData } from '../../validators';
import { Store } from '../../../store/validators';
import { fromDBStoreToStoreDTO } from '../../../store/mappers';

export const handler = async (
  event:
    | {
        arguments?: {
          storeId: string;
          posData: PosData;
        };
      }
    | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void> => {
  console.log(event, context);

  try {
    if (!event?.arguments?.storeId) {
      console.log('Missing store ID');
      throw new Error('Update POS error - missing store ID');
    }

    const posData = PosData.parse(event.arguments.posData);

    const prisma = await getClient(prismaClient);

    const updatedStore = await prisma.store.update({
      where: {
        id: event.arguments.storeId,
      },
      data: {
        pos: {
          upsert: {
            // will throw a Prisma error
            set: null,
            update: {
              posData: {
                upsert: {
                  set: posData,
                  update: posData,
                },
              },
            },
          },
        },
      },
    });

    return fromDBStoreToStoreDTO(updatedStore);
  } catch (error) {
    callback(error, null);
  }
};
