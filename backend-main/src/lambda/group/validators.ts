import { z } from 'zod';
import { Social } from '../social/validators';

export const Group = z.object({
  id: z.string().min(1),
  businessName: z.string().optional().nullable(),
  socials: z.array(Social),
});

export type Group = z.infer<typeof Group>;

export const GetGroupSocials = z.object({
  groupId: z.string().min(1),
});

export type GetGroupSocials = z.infer<typeof GetGroupSocials>;

export const GroupSocials = z.object({
  facebook: Social.optional().nullable(),
  instagram: Social.optional().nullable(),
});

export type GroupSocials = z.infer<typeof GroupSocials>;
