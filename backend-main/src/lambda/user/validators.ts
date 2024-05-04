import { z } from 'zod';
import { Store } from '../store/validators';

export const CognitoUser = z.object({
  cognitoId: z.string().min(1),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  email: z.string().min(1),
  phoneNumber: z.string().optional().nullable(),
  dialingCode: z.string().optional().nullable(),
  userPoolId: z.string().min(1),
  countryCode: z.string().optional().nullable(),
});
export type CognitoUser = z.infer<typeof CognitoUser>;

const UserGroupSocial = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
});

const UserGroup = z.object({
  id: z.string().min(1),
  businessName: z.string().optional().nullable(),
  socials: z.array(UserGroupSocial),
  avatarUrl: z.string().nullable().optional(),
  stores: z.array(Store),
});

export const User = z.object({
  id: z.string().min(1),
  cognitoId: z.string().min(1),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  email: z.string().min(1),
  phoneNumber: z.string().optional().nullable(),
  dialingCode: z.string().optional().nullable(),
  stripeId: z.string().optional().nullable(),
  termsAccepted: z.boolean().optional().nullable(),
});
export type User = z.infer<typeof User>;

export const UserWithGroups = z.object({
  id: z.string().min(1),
  cognitoId: z.string().min(1),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  email: z.string().min(1),
  phoneNumber: z.string().optional().nullable(),
  dialingCode: z.string().optional().nullable(),
  stripeId: z.string().optional().nullable(),
  termsAccepted: z.boolean().optional().nullable(),
  groups: z.array(UserGroup),
  countryCode: z.string().optional().nullable(),
});
export type UserWithGroups = z.infer<typeof UserWithGroups>;

export const UpdateUser = z.object({
  givenName: z.string().optional(),
  familyName: z.string().optional(),
  termsAccepted: z.boolean().optional(),
  stripeId: z.string().optional(),
});
export type UpdateUser = z.infer<typeof UpdateUser>;
