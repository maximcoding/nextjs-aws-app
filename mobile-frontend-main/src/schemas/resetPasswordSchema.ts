import { z } from 'zod';

type EmailValidationMessages = {
  emailInvalidFormat: string;
  emailEmpty: string;
};

export const getEmailSchema = (validationMessages: EmailValidationMessages) =>
  z.object({
    email: z
      .string()
      .min(1, { message: validationMessages.emailEmpty })
      .email({ message: validationMessages.emailInvalidFormat }),
  });

type PasswordValidationMessages = {
  passwordEmpty: string;
};

export const getPasswordSchema = (
  validationMessages: PasswordValidationMessages
) =>
  z.object({
    password: z.string().min(1, { message: validationMessages.passwordEmpty }),
  });
