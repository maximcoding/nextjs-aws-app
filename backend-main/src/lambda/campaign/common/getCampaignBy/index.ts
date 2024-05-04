import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import _isEmpty from 'lodash/isEmpty';
import { Campaign, GetCampaignBy } from '../../validators';
import { fromDBCampaignToCampaignDTO } from '../../mappers';

export type GetCampaignByEvent = {
  getCampaign: {
    Payload: GetCampaignBy;
  };
};

export const handler = async (
  event: GetCampaignByEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Campaign | void> => {
  console.log(JSON.stringify(event), context);
  try {
    const prisma = await getClient(prismaClient);

    const payload = GetCampaignBy.parse(event.getCampaign?.Payload);

    const where = {
      ...(payload.id ? { id: payload.id } : {}),
      ...(payload.remoteId ? { remoteId: payload.remoteId } : {}),
      ...(payload.paymentId ? { paymentId: payload.paymentId } : {}),
    };

    if (_isEmpty(where)) {
      throw new Error('Missing where parameter! Campaign not found!');
    }

    const campaign = await prisma.campaign.findFirst({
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

    if (!campaign) {
      throw new Error(
        `Campaign not found for given parameters: "${JSON.stringify(
          event.getCampaign.Payload
        )}"`
      );
    }

    return fromDBCampaignToCampaignDTO(campaign);
  } catch (err) {
    console.log('Failed to find campaign: ', err.message);
    callback(err, event);
  }
};
