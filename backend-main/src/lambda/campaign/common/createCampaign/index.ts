import { Context, Callback } from 'aws-lambda';
import {
  CampaignStatus,
  PrismaClient,
  getClient,
  PaymentStatus,
} from '@utils/prisma';
import { Campaign, CreateCampaign } from '../../validators';
import { fromDBCampaignToCampaignDTO } from '../../mappers';
import { BudgetOption, StripeSubscription } from '../../../stripe/validators';

export type CreateCampaignEvent = {
  budget: {
    Payload: BudgetOption;
  };
  stripeSubscription: {
    Payload: StripeSubscription;
  };
  input: CreateCampaign;
};

export const handler = async (
  event: CreateCampaignEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Campaign | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    CreateCampaign.parse(event.input);
    BudgetOption.parse(event.budget?.Payload);
    StripeSubscription.parse(event.stripeSubscription?.Payload);

    const prisma = await getClient(prismaClient);

    const { storeId, campaignName, adViewsCommitment, customersCommitment } =
      event.input;
    const budget = event.budget.Payload.value;

    const campaign = await prisma.campaign.create({
      data: {
        name: campaignName,
        storeId,
        budget,
        status: CampaignStatus.processing,
        paymentId: event.stripeSubscription.Payload.subscriptionId,
        paymentStatus: PaymentStatus.incomplete,
        ...(adViewsCommitment && customersCommitment
          ? {
              campaignCommitment: {
                adViews: adViewsCommitment,
                customers: customersCommitment,
              },
            }
          : {}),
      },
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
    console.log('Failed to create campaign: ', err.message);
    callback(err, event);
  }
};
