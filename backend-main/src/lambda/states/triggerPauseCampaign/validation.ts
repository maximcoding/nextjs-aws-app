import { z } from 'zod';

export const PauseCampaignInput = z.object({
  campaignId: z.string().min(1),
});

export type PauseCampaignInput = z.infer<typeof PauseCampaignInput>;
