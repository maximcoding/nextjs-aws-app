import z from 'zod';

export const StripeNotification = z.object({
  data: z.object({
    object: z.object({
      subscription: z.string().min(1),
      status: z.string().min(1),
      total: z.number(),
    }),
  }),
});

export type StripeNotification = z.infer<typeof StripeNotification>;

export const HandleStripeNotificationInput = z.object({
  paymentId: z.string().min(1),
  status: z.string().min(1),
  budget: z.string().min(1),
  serviceFee: z.string().min(1),
});

export type HandleStripeNotificationInput = z.infer<
  typeof HandleStripeNotificationInput
>;
