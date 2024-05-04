import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { AdSet, CreateAdSet } from '../../campaign/validators';
import { fromDBAdSetToAdSetDTO } from '../../campaign/mappers';

export type SaveAdSetsEvent = {
  arguments: {
    adSets: CreateAdSet[];
    campaignId: string;
  };
};

const saveAdSet = (
  adSet: CreateAdSet,
  campaignId: string,
  prisma: PrismaClient
) => {
  return prisma.adSet.create({
    data: {
      adSetType: adSet.adSetType,
      remoteId: adSet.remoteId,
      ...(adSet.content.length > 0
        ? {
            content: {
              createMany: {
                data: adSet.content,
              },
            },
          }
        : {}),
      ...(adSet.sharedAudiences.length
        ? {
            sharedAudiences: {
              connect: adSet.sharedAudiences.map((id) => ({
                id,
              })),
            },
          }
        : {}),
      ...(adSet.storeAudiences.length
        ? {
            storeAudiences: {
              connect: adSet.storeAudiences.map((id) => ({
                id,
              })),
            },
          }
        : {}),
      campaignId,
    },
    include: {
      storeAudiences: true,
      sharedAudiences: true,
      content: true,
    },
  });
};

export const handler = async (
  event: SaveAdSetsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<AdSet[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    if (!event.arguments?.adSets) {
      throw new Error('No ad sets found!');
    }

    const campaignId = event.arguments?.campaignId;

    if (!campaignId) {
      throw new Error('Campaign id not found!');
    }

    const createAdSets = event.arguments?.adSets.map((adSet) =>
      CreateAdSet.parse(adSet)
    );

    if (createAdSets.length <= 0) {
      console.log('List of ad sets is empty. Skipped...');
      return [];
    }

    const prisma = await getClient(prismaClient);

    const adSets = await prisma.$transaction(
      createAdSets.map((createAdSet) =>
        saveAdSet(createAdSet, campaignId, prisma)
      )
    );

    return adSets.map(fromDBAdSetToAdSetDTO);
  } catch (err) {
    console.log('Failed to create ad sets: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
