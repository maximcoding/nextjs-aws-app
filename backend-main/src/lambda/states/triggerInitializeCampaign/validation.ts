import { z } from 'zod';

export const InitializeCampaignInput = z.object({
  campaignId: z.string().min(1),
  storeId: z.string().min(1),
  groupId: z.string().min(1),
  contentRemoteIds: z.array(z.string().min(1)).min(1),
  priceId: z.string().min(1),
});

export type InitializeCampaignInput = z.infer<typeof InitializeCampaignInput>;
