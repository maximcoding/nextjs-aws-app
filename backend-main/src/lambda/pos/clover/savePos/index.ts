import { Store, StoreLocation } from '../../../store/validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PosStatus, PrismaClient } from '@utils/prisma';
import { SaveCloverPos } from '../validators';
import { fromDBStoreToStoreDTO } from '../../../store/mappers';

export const handler = async (
  event:
    | {
        arguments?: SaveCloverPos;
      }
    | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { storeId, merchant, token } = SaveCloverPos.parse(event?.arguments);

    const prisma = await getClient(prismaClient);

    const storeAddress: StoreLocation = {
      country: merchant.country,
      state: merchant.state,
      city: merchant.city,
      postalCode: merchant.postalCode,
      addressLine: merchant.addressLine,
    };

    const updatedStore = await prisma.store.update({
      where: {
        id: storeId,
      },
      data: {
        address: storeAddress,
        pos: {
          type: 'clover',
          status: PosStatus.active,
          posData: {
            accessToken: token.longLivedAccessToken,
            merchantId: merchant.id,
          },
        },
      },
    });

    if (!updatedStore.pos) {
      throw new Error('Clover POS not saved');
    }

    return fromDBStoreToStoreDTO(updatedStore);
  } catch (error) {
    console.log('Failed to save Clover POS: ', error.message);
    callback(error, null);
  }
};
