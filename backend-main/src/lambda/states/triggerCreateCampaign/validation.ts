import { z } from 'zod';
import { Campaign } from '../../campaign/validators';
import { StripeSubscription } from '../../stripe/validators';

export const CreateCampaignResponse = z.object({
  campaign: Campaign,
  subscription: StripeSubscription.optional().nullable(),
});

export type CreateCampaignResponse = z.infer<typeof CreateCampaignResponse>;
