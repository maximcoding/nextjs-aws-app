import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { UpdateAds } from '../../campaign/validators';

export type UpdateAdsEvent = {
  arguments: UpdateAds;
};

export const handler = async (
  event: UpdateAdsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<boolean | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const updates = UpdateAds.parse(event?.arguments);

    const prisma = await getClient(prismaClient);

    const adsIdToRemove = (updates.toRemove || [])
      .map(({ id }) => id)
      .filter((adId): adId is string => Boolean(adId));

    await Promise.all([
      updates.toAdd?.length
        ? prisma.ad.createMany({
            data: updates.toAdd,
          })
        : Promise.resolve(),
      adsIdToRemove.length
        ? prisma.ad.deleteMany({
            where: {
              id: {
                in: adsIdToRemove,
              },
            },
          })
        : Promise.resolve(),
    ]);

    return true;
  } catch (err) {
    console.log('Failed to update ad sets: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
