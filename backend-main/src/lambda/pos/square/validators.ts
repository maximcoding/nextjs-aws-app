import { z } from 'zod';

export const GetSquareCustomer = z.object({
  squareAccessToken: z.string().min(1),
  squareCustomerId: z.string().min(1),
});

export type GetSquareCustomer = z.infer<typeof GetSquareCustomer>;

export const GetSquareCustomers = z.object({
  squareAccessToken: z.string().min(1),
  limit: z.number().optional().nullable(),
  cursor: z.union([z.boolean(), z.string().min(1)]).optional(),
});

export type GetSquareCustomers = z.infer<typeof GetSquareCustomers>;

export const GetSquareOrder = z.object({
  squareAccessToken: z.string().min(1),
  remoteOrderId: z.string().min(1),
  storeId: z.string().min(1),
  storeCurrency: z.string().min(1),
});

export type GetSquareOrder = z.infer<typeof GetSquareOrder>;

export const GetSquareOrders = z.object({
  squareAccessToken: z.string().min(1),
  squareLocationId: z.string().min(1),
  storeId: z.string().min(1),
  storeCurrency: z.string().min(1),
  limit: z.number().optional().nullable(),
  cursor: z.union([z.boolean(), z.string().min(1)]).optional(),
});

export type GetSquareOrders = z.infer<typeof GetSquareOrders>;
