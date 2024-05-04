import { z } from 'zod';

export const EditCampaignBudgetInput = z.object({
  campaignId: z.string().min(1),
  priceId: z.string().min(1),
});

export type EditCampaignBudgetInput = z.infer<typeof EditCampaignBudgetInput>;
