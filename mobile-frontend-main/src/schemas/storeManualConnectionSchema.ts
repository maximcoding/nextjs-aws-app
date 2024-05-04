import { z } from 'zod';

type ValidationMessages = {
  storeNameEmpty: string;
  storeTypeEmpty: string;
};

const getSchema = (validationMessages: ValidationMessages) =>
  z.object({
    storeName: z
      .string()
      .min(1, { message: validationMessages.storeNameEmpty }),
    storeType: z
      .string()
      .min(1, { message: validationMessages.storeTypeEmpty }),
  });

export const manualConnectionLocation = z.object({
  country: z.string().min(1),
  state: z.string().optional(),
  city: z.string().min(1).optional(),
  street: z.string().min(1).optional(),
});

export default getSchema;
