import { z } from 'zod';

type ValidationMessages = {
  emailInvalidFormat: string;
  emailEmpty: string;
  passwordEmpty: string;
};

const getSchema = (validationMessages: ValidationMessages) =>
  z.object({
    email: z
      .string()
      .min(1, { message: validationMessages.emailEmpty })
      .email({ message: validationMessages.emailInvalidFormat }),
    password: z.string().min(1, { message: validationMessages.passwordEmpty }),
  });

export default getSchema;
