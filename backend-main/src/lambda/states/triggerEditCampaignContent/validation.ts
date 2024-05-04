import { z } from 'zod';

export const EditCampaignContentInput = z.object({
  campaignId: z.string().min(1),
  contentRemoteIds: z.array(z.string().min(1)),
  groupId: z.string().min(1),
});

export type EditCampaignContentInput = z.infer<typeof EditCampaignContentInput>;
