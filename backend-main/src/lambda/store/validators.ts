import { z } from 'zod';
import { Pos } from '../pos/validators';

export const StoreLocation = z.object({
  addressLine: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  timeZone: z.string().optional().nullable(),
});

export type StoreLocation = z.infer<typeof StoreLocation>;

export const Store = z.object({
  id: z.string().min(1),
  name: z.string().optional().nullable(),
  groupId: z.string().min(1),
  pos: Pos.optional().nullable(),
  address: StoreLocation,
  phoneNumber: z.string().optional().nullable(),
  currency: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  conversionThreshold: z.string().min(1),
});

export type Store = z.infer<typeof Store>;

export const GetStoreLocation = z.object({
  storeId: z.string().min(1),
});

export type GetStoreLocation = z.infer<typeof GetStoreLocation>;

export const GetStoreByLocation = z.object({
  locationId: z.string().min(1),
});

export type GetStoreByLocation = z.infer<typeof GetStoreByLocation>;

export const ManualAddStore = z.object({
  groupId: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  country: z.string().min(1),
  city: z.string().min(1),
  street: z.string().min(1),
});

export type ManualAddStore = z.infer<typeof ManualAddStore>;

export const GetStoresBy = z.object({
  posType: z.string().optional().nullable(),
  audienceUpdateDate: z.string().optional().nullable(),
  cursor: z.union([z.string().optional(), z.boolean()]),
  paginate: z.boolean().optional(),
  limit: z.union([z.string(), z.number()]).optional(),
  groupId: z.string().optional(),
  isManuallyConnected: z.boolean().optional(),
});

export type GetStoresBy = z.infer<typeof GetStoresBy>;

export const CreateStore = z.object({
  groupId: z.string().min(1),
  businessName: z.string().min(1),
  currency: z.string().min(1),
  country: z.string().min(1),
});
export type CreateStore = z.infer<typeof CreateStore>;

export const GetStoreBy = z.object({
  merchantId: z.string().optional().nullable(),
  posType: z.string().optional().nullable(),
});
export type GetStoreBy = z.infer<typeof GetStoreBy>;
