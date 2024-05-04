import { z } from 'zod';

export const CustomerSchema = z
  .object({
    customerFirstName: z.string().optional(),
    customerLastName: z.string().optional(),
    customerPhoneNumber: z.string().optional(),
    customerEmail: z.string().optional(),
    customerFirstPurchaseDate: z.coerce.date().optional(),
    customerLastPurchaseDate: z.coerce.date().optional(),
    customerVisitsSoFar: z.number().optional(),
  })
  .refine(
    ({
      customerFirstName,
      customerLastName,
      customerEmail,
      customerPhoneNumber,
    }) =>
      customerFirstName !== undefined ||
      customerLastName !== undefined ||
      customerEmail !== undefined ||
      customerPhoneNumber !== undefined,
    { message: 'No customer data provided' }
  );
