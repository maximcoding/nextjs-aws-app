import { z } from 'zod';
import { SocialContent } from '../../social/validators';

export const UpdateCampaignContentInput = z.object({
  campaignId: z.string().min(1),
  socialContent: z.array(SocialContent),
  groupId: z.string().min(1),
});

export type UpdateCampaignContentInput = z.infer<
  typeof UpdateCampaignContentInput
>;
