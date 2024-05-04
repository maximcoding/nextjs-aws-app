import { z } from 'zod';

export const GetCloverToken = z.object({
  authCode: z.string().min(1),
});
export type GetCloverToken = z.infer<typeof GetCloverToken>;

export const CloverToken = z.object({
  longLivedAccessToken: z.string().min(1),
});
export type CloverToken = z.infer<typeof CloverToken>;

export const GetCloverMerchant = z.object({
  longLivedAccessToken: z.string().min(1),
  merchantId: z.string().min(1),
});
export type GetCloverMerchant = z.infer<typeof GetCloverMerchant>;

export const CloverMerchant = z.object({
  id: z.string().min(1),
  businessName: z.string().min(1),
  country: z.string().min(1).optional().nullable(),
  state: z.string().min(1).optional().nullable(),
  city: z.string().min(1).optional().nullable(),
  addressLine: z.string().min(1).optional().nullable(),
  postalCode: z.string().min(1).optional().nullable(),
  currency: z.string().min(1),
});
export type CloverMerchant = z.infer<typeof CloverMerchant>;

export const SaveCloverPos = z.object({
  storeId: z.string().min(1),
  merchant: CloverMerchant,
  token: CloverToken,
});
export type SaveCloverPos = z.infer<typeof SaveCloverPos>;

export const CloverNotificationInput = z.object({
  merchantId: z.string().min(1),
  remoteOrderId: z.string().min(1),
  eventType: z.enum(['created', 'updated']),
});
export type CloverNotificationInput = z.infer<typeof CloverNotificationInput>;

export const GetCloverOrder = z.object({
  merchantId: z.string().min(1),
  id: z.string().min(1),
  longLivedAccessToken: z.string().min(1),
  storeId: z.string().min(1),
  storeCurrency: z.string().min(1),
});
export type GetCloverOrder = z.infer<typeof GetCloverOrder>;

export const GetCloverCustomer = z.object({
  merchantId: z.string().min(1),
  id: z.string().min(1),
  longLivedAccessToken: z.string().min(1),
});
export type GetCloverCustomer = z.infer<typeof GetCloverCustomer>;
