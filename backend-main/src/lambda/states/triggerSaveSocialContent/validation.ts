import { z } from 'zod';
import { SocialContent } from '../../social/validators';

export const SaveSocialContentInput = z.object({
  groupId: z.string().min(1),
  socialContentFacebook: z.array(SocialContent),
  socialContentInstagram: z.array(SocialContent),
});

export type SaveSocialContentInput = z.infer<typeof SaveSocialContentInput>;
