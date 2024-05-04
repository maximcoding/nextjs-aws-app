import { z } from 'zod';

type AccountDetailsValidationMessages = {
  firstNameEmpty: string;
  lastNameEmpty: string;
};

const getSchema = (validationMessages: AccountDetailsValidationMessages) =>
  z.object({
    firstName: z
      .string()
      .min(1, { message: validationMessages.firstNameEmpty }),
    lastName: z.string().min(1, { message: validationMessages.lastNameEmpty }),
  });

export default getSchema;
