import { AdSetType, CampaignStatus, PaymentStatus } from '@utils/prisma';
import { string, z } from 'zod';
import { SharedAudience, StoreAudience } from '../audience/validators';

export const Ad = z.object({
  id: z.string().optional(),
  contentId: z.string().min(1),
  remoteId: z.string().min(1),
  socialData: z.object({}).passthrough().optional().nullable(),
});

export type Ad = z.infer<typeof Ad>;

export const AdWithAdSet = Ad.extend({
  adSetId: string().min(1),
});

export type AdWithAdSet = z.infer<typeof AdWithAdSet>;

export const AdSet = z.object({
  id: z.string().min(1),
  remoteId: z.string().min(1),
  content: z.array(Ad).optional().nullable(),
  adSetType: z.nativeEnum(AdSetType),
  sharedAudiences: z.array(SharedAudience).optional().nullable(),
  storeAudiences: z.array(StoreAudience).optional().nullable(),
});

export type AdSet = z.infer<typeof AdSet>;

export const CreateAdSet = z.object({
  remoteId: z.string().min(1),
  content: z.array(Ad),
  storeAudiences: z.array(z.string()),
  sharedAudiences: z.array(z.string()),
  adSetType: z.nativeEnum(AdSetType),
});

export type CreateAdSet = z.infer<typeof CreateAdSet>;

export const CampaignCommitment = z.object({
  adViews: z.string().min(1),
  customers: z.string().min(1),
});

export type CampaignCommitment = z.infer<typeof CampaignCommitment>;

export const Campaign = z.object({
  id: z.string().min(1),
  remoteId: z.string().min(1).optional().nullable(),
  name: z.string().min(1),
  budget: z.string().min(1),
  storeId: z.string().min(1),
  adSets: z.array(AdSet).optional().nullable(),
  status: z.nativeEnum(CampaignStatus),
  paymentId: z.string().optional().nullable(),
  paymentStatus: z.nativeEnum(PaymentStatus),
  campaignCommitment: CampaignCommitment.optional().nullable(),
  shouldPauseFacebookCampaign: z.boolean().optional(),
});

export type Campaign = z.infer<typeof Campaign>;

export const CreateCampaign = z.object({
  campaignName: z.string().min(1),
  storeId: z.string().min(1),
  contentRemoteIds: z.array(z.string().min(1)).min(1),
  paymentMethodId: z.string().min(1),
  priceId: z.string().min(1),
  adViewsCommitment: z.string().optional().nullable(),
  customersCommitment: z.string().optional().nullable(),
  partiallyIntegrated: z.boolean().optional().nullable(),
});

export type CreateCampaign = z.infer<typeof CreateCampaign>;

export const UpdateCampaign = z.object({
  id: z.string().min(1),
  campaignName: z.string().optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
  remoteId: z.string().optional(),
  budget: z.string().optional(),
});

export type UpdateCampaign = z.infer<typeof UpdateCampaign>;

export const GetCampaignBy = z.object({
  id: z.string().optional().nullable(),
  remoteId: z.string().optional().nullable(),
  paymentId: z.string().optional().nullable(),
});

export type GetCampaignBy = z.infer<typeof GetCampaignBy>;

export const GetCampaignsBy = z.object({
  groupId: z.string().optional().nullable(),
  storeId: z.string().optional().nullable(),
  status: z.nativeEnum(CampaignStatus).optional().nullable(),
});

export type GetCampaignsBy = z.infer<typeof GetCampaignsBy>;

export const CampaignCommitmentOptions = z.object({
  idealAdFrequency: z.string().min(1),
  adViewsRate: z.string().min(1),
});

export type CampaignCommitmentOptions = z.infer<
  typeof CampaignCommitmentOptions
>;

export const UpdateAds = z.object({
  toRemove: z.array(AdWithAdSet).optional(),
  toAdd: z.array(AdWithAdSet).optional(),
});

export type UpdateAds = z.infer<typeof UpdateAds>;
