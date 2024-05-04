import {
  CampaignCreatedSchema,
  ManualConnectSchema,
  SubscriptionCreatedSchema,
} from '../validators';
import { User } from '../../user/validators';
import { AdSet, Campaign } from '../../campaign/validators';
import { StoreLocation } from '../../store/validators';
import { Group } from '.prisma/client';

export const getCampaignPayload = ({
  campaign,
  user,
  newAdSet,
  returningAdSet,
  location,
}: {
  campaign: Campaign;
  newAdSet?: AdSet;
  returningAdSet?: AdSet;
  user: User;
  location: StoreLocation;
}) =>
  CampaignCreatedSchema.parse({
    campaignAdsView: campaign.campaignCommitment?.adViews,
    campaignBudget: Number(campaign.budget) / 100,
    campaignRemoteId: campaign.remoteId,
    campaignCustomers: campaign.campaignCommitment?.customers,
    campaignId: campaign.id,
    campaignStoreId: campaign.storeId,
    campaignLocation: location,
    campaignName: campaign.name,
    id: user.id,
    newAdSetId: newAdSet?.id,
    newAdSetRemoteId: newAdSet?.remoteId,
    returningAdSetId: returningAdSet?.id,
    returningAdSetRemoteId: returningAdSet?.remoteId,
  });

export const getManualConnect = ({
  address,
  group,
  storeId,
  storeName,
}: {
  group: Group;
  address: StoreLocation;
  storeId: string;
  storeName?: string | null;
}) =>
  ManualConnectSchema.parse({
    groupId: group.id,
    id: group.ownerId,
    POSname: 'manual',
    storeAddress: address,
    storeId: storeId,
    storeName: storeName ?? 'no-name',
  });

export const getSubscriptionCreated = ({
  budget,
  campaign,
  serviceFee,
  subscriptionId,
  user,
  status,
}: {
  budget: string;
  user: User;
  campaign: Campaign;
  serviceFee: string;
  subscriptionId: string;
  status: string;
}) =>
  SubscriptionCreatedSchema.parse({
    subscriptionAmount: budget,
    paymentStatus: status,
    campaignId: campaign.id,
    stripeCustomerId: user.stripeId ?? 'no-id',
    id: user.id,
    stripeSubscriptionId: subscriptionId,
    fee: serviceFee,
  });
