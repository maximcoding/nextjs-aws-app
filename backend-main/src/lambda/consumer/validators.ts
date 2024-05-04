import { z } from 'zod';
import { StoreLocation } from '../store/validators';

export const ConsumerPastValue = z.object({
  phoneNumber: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  lastPurchaseAddress: StoreLocation.optional().nullable(),
});

export const ImportData = z.object({
  remoteId: z.string().min(1),
  posType: z.string().min(1),
});

export const Consumer = z.object({
  id: z.string().min(1),
  phoneNumber: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  unspecified: z.boolean(),
  pastValues: z.array(ConsumerPastValue).optional(),
  lastPurchaseAddress: StoreLocation.optional().nullable(),
  importData: z.array(ImportData).optional(),
});

export type Consumer = z.infer<typeof Consumer>;

export const CreateConsumer = z.object({
  phoneNumber: z.string().optional(),
  email: z.string().optional(),
  posType: z.string().min(1),
  posData: z.object({}).passthrough(),
  remoteId: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  importData: z
    .array(
      z.object({
        posType: z.string().min(1),
        remoteId: z.string(),
      })
    )
    .optional(),
});

export type CreateConsumer = z.infer<typeof CreateConsumer>;

export const CreateConsumerWithId = CreateConsumer.extend({
  id: z.string().min(1),
});

export type CreateConsumerWithId = z.infer<typeof CreateConsumerWithId>;

export const GetConsumersBy = z.object({
  storeId: z.string().optional().nullable(),
  createDate: z.coerce.date().optional(),
  cursor: z.union([z.string().optional(), z.boolean()]),
  paginate: z.boolean().optional(),
  limit: z.union([z.string(), z.number()]).optional(),
});

export type GetConsumersBy = z.infer<typeof GetConsumersBy>;

export const ConsumerPosData = z.object({
  consumerId: z.string().min(1),
  type: z.string().min(1),
  data: z.object({}).passthrough(),
  createdAt: z.string(),
});

export type ConsumerPosData = z.infer<typeof ConsumerPosData>;

export const ExtendCreateConsumersWithId = z.object({
  consumers: z.array(Consumer),
  createConsumers: z.array(CreateConsumer),
});

export type ExtendCreateConsumersWithId = z.infer<
  typeof ExtendCreateConsumersWithId
>;

export const GetNewConsumersForStore = z.object({
  storeId: z.string().min(1),
  createDate: z.coerce.date(),
  cursor: z.union([z.string(), z.boolean()]).optional(),
  limit: z.union([z.string(), z.number()]).optional(),
  paginate: z.boolean().default(false).optional(),
});

export type GetNewConsumersForStore = z.infer<typeof GetNewConsumersForStore>;

export type Paginated<T> = {
  elements: T[];
  limit?: number;
  cursor?: string | boolean;
};
