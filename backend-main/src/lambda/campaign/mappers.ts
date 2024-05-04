import {
  Campaign as DBCampaign,
  AdSet as DBAdSet,
  Ad as DBAd,
  SharedAudience as DBSharedAudience,
  StoreAudience as DBStoreAudience,
  Store,
  Group,
} from '@utils/prisma';
import {
  fromDBSharedAudiencetoSharedAudienceDTO,
  fromDBStoreAudiencetoStoreAudienceDTO,
} from '../audience/mappers';
import { AdSet, Campaign, Ad } from './validators';

type DBCampaignWithAdSets = DBCampaign & {
  adSets: DBAdSetWithAdsAndAudiences[];
};

type CampaignWithAdSetAndStoreAndGroup = DBCampaignWithAdSets & {
  store?: Store & {
    group: Group;
  };
};

type DBAdSetWithAdsAndAudiences = DBAdSet & {
  content: DBAd[];
  sharedAudiences: DBSharedAudience[];
  storeAudiences: DBStoreAudience[];
};

export const fromDBCampaignToCampaignDTO = (
  campaign: CampaignWithAdSetAndStoreAndGroup
): Campaign => {
  return {
    id: campaign.id,
    remoteId: campaign.remoteId,
    name: campaign.name,
    budget: campaign.budget,
    storeId: campaign.storeId,
    adSets: campaign.adSets ? campaign.adSets.map(fromDBAdSetToAdSetDTO) : null,
    status: campaign.status,
    paymentId: campaign.paymentId,
    paymentStatus: campaign.paymentStatus,
    campaignCommitment: campaign.campaignCommitment,
    shouldPauseFacebookCampaign:
      campaign.store?.group?.partiallyIntegrated ?? false,
  };
};

export const fromDBAdSetToAdSetDTO = (
  adSet: DBAdSetWithAdsAndAudiences
): AdSet => {
  return {
    id: adSet.id,
    remoteId: adSet.remoteId,
    content: adSet.content.map(fromDBAdToAdDTO),
    adSetType: adSet.adSetType,
    sharedAudiences: adSet.sharedAudiences.map(
      fromDBSharedAudiencetoSharedAudienceDTO
    ),
    storeAudiences: adSet.storeAudiences.map(
      fromDBStoreAudiencetoStoreAudienceDTO
    ),
  };
};

export const fromDBAdToAdDTO = (ad: DBAd): Ad => {
  return {
    id: ad.id,
    remoteId: ad.remoteId,
    contentId: ad.contentId,
    socialData: ad.socialData,
  };
};
