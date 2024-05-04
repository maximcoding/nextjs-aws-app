import { Context, Callback } from 'aws-lambda';
import _isEmpty from 'lodash/isEmpty';
import { PrismaClient, getClient } from '@utils/prisma';
import { Campaign, GetCampaignsBy } from '../../validators';
import { fromDBCampaignToCampaignDTO } from '../../mappers';

export type GetCampaignsByEvent = {
  arguments: GetCampaignsBy;
};

export const handler = async (
  event: GetCampaignsByEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Campaign[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const { groupId, storeId, status } = event.arguments;

    const where = {
      ...(groupId ? { store: { groupId } } : {}),
      ...(storeId ? { storeId } : {}),
      ...(status ? { status } : {}),
    };

    if (_isEmpty(where)) {
      return [];
    }

    const campaigns = await prisma.campaign.findMany({
      where,
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    if (!campaigns) {
      return [];
    }

    return campaigns.map(fromDBCampaignToCampaignDTO);
  } catch (err) {
    console.log('Failed to find campaigns: ', err.message);
    callback(err, event);
  }
};
