import { z } from 'zod';

export const PosData = z.object({
  accessToken: z.string().min(1).optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
  tokenType: z.string().min(1).optional().nullable(),
  merchantId: z.string().min(1).optional().nullable(),
  locationId: z.string().optional().nullable(),
  refreshToken: z.string().min(1).optional().nullable(),
});

export type PosData = z.infer<typeof PosData>;

export const Pos = z.object({
  type: z.string().min(1),
  status: z.string().min(1),
  posData: PosData.optional().nullable(),
  isManuallyConnected: z.boolean().optional(),
});

export type Pos = z.infer<typeof Pos>;

export const Address = z.object({
  address: z.string().min(1),
  locality: z.string().min(1),
  sublocality: z.string(),
  administrativeDistrict: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
});

export type Address = z.infer<typeof Address>;

export const Location = z.object({
  id: z.string().min(1),
  name: z.string().optional().nullable(),
  businessName: z.string().optional().nullable(),
  address: Address.optional().nullable(),
  phoneNumber: z.string().optional().nullable(),
  timeZone: z.string(),
});

export type Location = z.infer<typeof Location>;

export const ManualAddStoreInput = z.object({
  groupId: z.string().min(1),
  type: z.string().min(1),
  name: z.string().min(1),
  country: z.string(),
  city: z.string(),
  street: z.string(),
  state: z.string().optional(),
});

export type ManualAddStoreInput = z.infer<typeof ManualAddStoreInput>;

export const PosConfig = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().min(1),
  integrationType: z.union([
    z.literal('manual'),
    z.literal('webhook'),
    z.literal('pushEvent'),
  ]),
  integrationInfo: z
    .object({
      steps: z.string().array().optional(),
      url: z.string().optional(),
    })
    .optional(),
});
export type PosConfig = z.infer<typeof PosConfig>;
