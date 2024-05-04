import { Context, Callback } from 'aws-lambda';
import {
  PrismaClient,
  getClient,
  PaymentStatus,
  CampaignStatus,
} from '@utils/prisma';
import _omit from 'lodash/omit';
import { Campaign, UpdateCampaign } from '../../validators';
import { fromDBCampaignToCampaignDTO } from '../../mappers';

export type UpdateCampaignEvent = {
  arguments: UpdateCampaign;
};

const overrideStatusBaseOn = (
  paymentsStatus: PaymentStatus
): CampaignStatus => {
  switch (paymentsStatus) {
    case PaymentStatus.done:
      return CampaignStatus.active;
    case PaymentStatus.failed:
    case PaymentStatus.incomplete:
      return CampaignStatus.paused;
    default:
      return CampaignStatus.paused;
  }
};

export const handler = async (
  event: UpdateCampaignEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Campaign | void> => {
  console.log(event, context);

  try {
    const updateCampaign = UpdateCampaign.strict().parse(event.arguments);

    const prisma = await getClient(prismaClient);

    console.log('Updating campaign: ', JSON.stringify(updateCampaign));

    if (updateCampaign.paymentStatus && !updateCampaign.status) {
      updateCampaign.status = overrideStatusBaseOn(
        updateCampaign.paymentStatus
      );
    }

    const campaign = await prisma.campaign.update({
      where: {
        id: updateCampaign.id,
      },
      data: _omit(updateCampaign, 'id'),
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

    return fromDBCampaignToCampaignDTO(campaign);
  } catch (err) {
    console.log('Failed to update campaign: ', err.message);
    callback(err, event);
  }
};
