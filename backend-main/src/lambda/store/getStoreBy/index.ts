import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { GetStoreBy, Store } from '../validators';
import { fromDBStoreToStoreDTO } from '../mappers';

type GetStoreByEvent = {
  arguments?: GetStoreBy;
};

export const handler = async (
  event: GetStoreByEvent | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void | null> => {
  console.log(JSON.stringify(event), context);

  try {
    const { merchantId, posType } = GetStoreBy.parse(event?.arguments);

    if (!merchantId && !posType) {
      throw new Error('Query parameters not provided - skipping');
    }

    const prisma = await getClient(prismaClient);

    const queryByPosType = posType ? { type: posType } : {};
    const queryByMerchantId = merchantId
      ? { posData: { is: { merchantId } } }
      : {};

    const foundStore = await prisma.store.findFirst({
      where: {
        pos: {
          is: {
            ...queryByPosType,
            ...queryByMerchantId,
          },
        },
      },
    });

    if (!foundStore) {
      console.log('Store not found');
      return null;
    }

    return fromDBStoreToStoreDTO(foundStore);
  } catch (error) {
    console.log('Getting store by failed with an error: ', error.message);
    callback(error, null);
  }
};
