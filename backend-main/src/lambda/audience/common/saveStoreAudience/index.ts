import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { CreateAudience, StoreAudience } from '../../validators';
import { fromDBStoreAudiencetoStoreAudienceDTO } from '../../mappers';

export type SaveStoreAudienceEvent = {
  arguments: {
    audience: CreateAudience;
    storeId: string;
  };
};

export const handler = async (
  event: SaveStoreAudienceEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<StoreAudience | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const audience = CreateAudience.parse(event.arguments?.audience);

    if (!event.arguments?.storeId) {
      throw new Error('Store audience is missing a store id');
    }

    const storeAudience = await prisma.storeAudience.create({
      data: {
        name: audience.name,
        integrations: audience.integrations,
        store: {
          connect: {
            id: event.arguments.storeId,
          },
        },
      },
    });

    return fromDBStoreAudiencetoStoreAudienceDTO(storeAudience);
  } catch (err) {
    console.log('Failed to create audience in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
