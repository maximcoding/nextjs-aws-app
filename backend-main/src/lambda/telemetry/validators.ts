import { z } from 'zod';
import { StoreLocation } from '../store/validators';
import { SocialType } from '.prisma/client';

export enum UserStatus {
  EMAIL_VERIFIED = 'Email Verified',
  USER_CREATED = 'User Created',
}

export interface CreateUserPayload {
  id: string;
  email: string;
  status: UserStatus;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
}

export const CreateUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  status: z.nativeEnum(UserStatus),
  firstName: z.string(),
  lastName: z.string(),
  phoneNumber: z.string().nullable().optional(),
});

export type CreateUser = z.infer<typeof CreateUserSchema>;

export const CreateUserWithoutStatusSchema = CreateUserSchema.omit({
  status: true,
});

export type CreateUserWithoutStatus = z.infer<
  typeof CreateUserWithoutStatusSchema
>;

export const PageSelectedSchema = z.object({
  id: z.string(),
  pageName: z.string().nullable().optional(),
  pageId: z.string().nullable().optional(),
  type: z.nativeEnum(SocialType),
  groupId: z.string(),
});

export type PageSelected = z.infer<typeof PageSelectedSchema>;

export const ContentSelectedSchema = z.object({
  id: z.string(),
  posts: z.number(),
});

export type ContentSelected = z.infer<typeof ContentSelectedSchema>;

export const ManualConnectSchema = z.object({
  id: z.string(),
  storeId: z.string(),
  storeName: z.string(),
  groupId: z.string(),
  POSname: z.string(),
  storeAddress: StoreLocation,
});

export type ManualConnect = z.infer<typeof ManualConnectSchema>;

export const CampaignCreatedSchema = z.object({
  id: z.string(),
  campaignName: z.string(),
  campaignId: z.string(),
  campaignStoreId: z.string(),
  campaignRemoteId: z.string(),
  campaignLocation: StoreLocation,
  returningAdSetId: z.string(),
  returningAdSetRemoteId: z.string(),
  newAdSetId: z.string(),
  newAdSetRemoteId: z.string(),
  campaignBudget: z.number(),
  campaignAdsView: z.string(),
  campaignCustomers: z.string(),
});

export type CampaignCreated = z.infer<typeof CampaignCreatedSchema>;

export const SubscriptionCreatedSchema = z.object({
  id: z.string(),
  campaignId: z.string(),
  paymentStatus: z.string(),
  stripeSubscriptionId: z.string(),
  stripeCustomerId: z.string(),
  subscriptionAmount: z.string(),
  fee: z.string(),
});

export type SubscriptionCreated = z.infer<typeof SubscriptionCreatedSchema>;
