import { z } from 'zod';
import { Campaign } from '../campaign/validators';

export const StripeCustomer = z.object({
  name: z.string().min(1),
  id: z.string().min(1),
});

export type StripeCustomer = z.infer<typeof StripeCustomer>;

export const StripeSetupIntent = z.object({
  ephemeralKey: z.string().min(1),
  setupIntentKey: z.string().min(1),
  customerId: z.string().min(1),
});

export type StripeSetupIntent = z.infer<typeof StripeSetupIntent>;

export const PaymentMethod = z.object({
  id: z.string().min(1),
  last4: z.string().min(4),
  brand: z.string().min(1),
});
export type PaymentMethod = z.infer<typeof PaymentMethod>;

export const StripeSubscription = z.object({
  subscriptionId: z.string().min(1),
  clientSecret: z.string().optional().nullable(),
});

export type StripeSubscription = z.infer<typeof StripeSubscription>;

export const Pricing = z.object({
  value: z.string().min(1),
  id: z.string().min(1),
});

export type Pricing = z.infer<typeof Pricing>;

export const BudgetOptions = z.object({
  serviceFee: z.string().min(1),
  pricingOptions: z.array(Pricing),
});

export type BudgetOptions = z.infer<typeof BudgetOptions>;

export const BudgetOption = z.object({
  value: z.string().min(1),
  id: z.string().min(1),
  serviceFee: z.string().min(1),
});

export type BudgetOption = z.infer<typeof BudgetOption>;

export const CreateSubscription = z.object({
  customerId: z.string().min(1),
  priceId: z.string().min(1),
  paymentMethodId: z.string().min(1),
});

export type CreateSubscription = z.infer<typeof CreateSubscription>;

export const UpdateSubscription = z.object({
  priceId: z.string().min(1),
  campaign: Campaign,
});

export type UpdateSubscription = z.infer<typeof UpdateSubscription>;
