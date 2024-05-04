import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { Campaign } from '../../validators';
import { fromDBCampaignToCampaignDTO } from '../../mappers';

export type GetCampaignEvent = {
  arguments: {
    campaignId: string;
    includeGroup?: boolean;
  };
};

export const handler = async (
  event: GetCampaignEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Campaign | void> => {
  console.log(event, context);

  try {
    if (!event.arguments?.campaignId) {
      throw new Error('Missing campaign id!');
    }

    const prisma = await getClient(prismaClient);

    const campaign = await prisma.campaign.findFirst({
      where: {
        id: event.arguments.campaignId,
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        ...(event.arguments.includeGroup
          ? {
              store: {
                include: {
                  group: true,
                },
              },
            }
          : {}),
      },
    });

    if (!campaign) {
      throw new Error(
        `Campaign with id "${event.arguments.campaignId}" not found!`
      );
    }

    return fromDBCampaignToCampaignDTO(campaign);
  } catch (err) {
    console.log('Failed to get campaign: ', err.message);
    callback(err, event);
  }
};
