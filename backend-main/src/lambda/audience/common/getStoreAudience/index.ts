import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { StoreAudience } from '../../validators';
import { fromDBStoreAudiencetoStoreAudienceDTO } from '../../mappers';

export type GetStoreAudienceEvent = {
  arguments: {
    storeId: string;
  };
};

export const handler = async (
  event: GetStoreAudienceEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<StoreAudience | null | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const storeId = event.arguments?.storeId;

    if (!storeId) {
      throw new Error('Missing store id parameter!');
    }

    const storeAudience = await prisma.storeAudience.findFirst({
      where: {
        storeId: storeId,
      },
    });

    if (!storeAudience) {
      console.log(`Store audience not found! (storeId: ${storeId})`);
      return null;
    }

    return fromDBStoreAudiencetoStoreAudienceDTO(storeAudience);
  } catch (err) {
    console.log('Failed to find audience: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
