import { AudienceFilterType, AudienceIntegrationType } from '@utils/prisma';
import { z } from 'zod';

export const AudienceIntegration = z.object({
  type: z.nativeEnum(AudienceIntegrationType),
  remoteId: z.string().min(1),
});

export type AudienceIntegration = z.infer<typeof AudienceIntegration>;

export const StoreAudience = z.object({
  id: z.string().min(1),
  name: z.string(),
  integrations: z.array(AudienceIntegration),
  storeId: z.string().min(1),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  audienceUpdatedAt: z.coerce.date().optional().nullable(),
});

export type StoreAudience = z.infer<typeof StoreAudience>;

export const SharedAudience = z.object({
  id: z.string().min(1),
  name: z.string(),
  filterType: z.nativeEnum(AudienceFilterType),
  filterValue: z.string(),
  integrations: z.array(AudienceIntegration),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  audienceUpdatedAt: z.coerce.date().optional().nullable(),
});

export type SharedAudience = z.infer<typeof SharedAudience>;

export const CreateAudience = z.object({
  name: z.string().min(1),
  integrations: z.array(AudienceIntegration),
});

export type CreateAudience = z.infer<typeof CreateAudience>;

export const CreateSharedAudience = CreateAudience.extend({
  filterType: z.nativeEnum(AudienceFilterType),
  filterValue: z.string(),
});

export type CreateSharedAudience = z.infer<typeof CreateSharedAudience>;

export const GetStoreAudiences = z.object({
  storeId: z.string().min(1).optional(),
  audienceUpdatedAt: z.string().optional(),
  cursor: z.union([z.string(), z.boolean()]).optional(),
  limit: z.string().optional(),
  paginate: z.boolean().default(false).optional(),
});

export type GetStoreAudiences = z.infer<typeof GetStoreAudiences>;
