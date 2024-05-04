import { OrderConversion } from '@utils/prisma';
import { z } from 'zod';

export const Order = z.object({
  id: z.string().min(1),
  remoteId: z.string().optional().nullable(),
  storeId: z.string(),
  consumerId: z.string().optional().nullable(),
  posType: z.string().min(1),
  price: z.string(),
  conversion: z.nativeEnum(OrderConversion),
  createTime: z.coerce.date(),
  createdAt: z.coerce.date().optional().nullable(),
});

export type Order = z.infer<typeof Order>;

export const CreateOrder = z.object({
  remoteId: z.string().optional().nullable(),
  storeId: z.string(),
  posType: z.string().min(1),
  posData: z.object({}).passthrough(),
  price: z.string(),
  conversion: z.nativeEnum(OrderConversion).optional(),
  createTime: z.coerce.date(),
  currency: z.string(),
});

export type CreateOrder = z.infer<typeof CreateOrder>;

export const CreateOrderWithConsumer = CreateOrder.extend({
  consumerRemoteId: z.string().optional().nullable(),
});

export type CreateOrderWithConsumer = z.infer<typeof CreateOrderWithConsumer>;

export const OrderPosData = z.object({
  orderId: z.string().min(1),
  type: z.string().min(1),
  data: z.object({}).passthrough(),
  createdAt: z.string(),
});

export type OrderPosData = z.infer<typeof OrderPosData>;

export const CreateOrderWithId = CreateOrderWithConsumer.extend({
  id: z.string().min(1),
  consumerId: z.string().optional(),
});

export type CreateOrderWithId = z.infer<typeof CreateOrderWithId>;

export const GetOrderBy = z.object({
  storeId: z.string().optional().nullable(),
  remoteId: z.string().optional().nullable(),
});

export type GetOrderBy = z.infer<typeof GetOrderBy>;

export const UpdateOrder = z.object({
  consumerId: z.string().optional().nullable(),
});

export type UpdateOrder = z.infer<typeof UpdateOrder>;
