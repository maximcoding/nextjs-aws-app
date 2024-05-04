import { parsePhoneNumber } from 'awesome-phonenumber';
import isStrongPassword from 'validator/lib/isStrongPassword';
import { z } from 'zod';

type SignUpValidationMessages = {
  nameEmpty: string;
  phoneInvalidFormat: string;
  emailEmpty: string;
  emailInvalidFormat: string;
  passwordEmpty: string;
  passwordInvalidFormat: string;
};

const getSchema = (validationMessages: SignUpValidationMessages) =>
  z.object({
    firstName: z.string().min(1, { message: validationMessages.nameEmpty }),
    lastName: z.string().min(1, { message: validationMessages.nameEmpty }),
    phone: z
      .object({
        number: z.string(),
        prefix: z.string(),
        countryCode: z.string(),
      })
      .refine(
        (value) => {
          const parsedNumber = parsePhoneNumber(
            `${value.prefix}${value.number}`
          );

          return parsedNumber.isValid();
        },
        { message: validationMessages.phoneInvalidFormat }
      ),
    email: z
      .string()
      .min(1, { message: validationMessages.emailEmpty })
      .email({ message: validationMessages.emailInvalidFormat }),
    password: z
      .string()
      .min(1, { message: validationMessages.passwordEmpty })
      .refine(
        (value) =>
          isStrongPassword(value, {
            returnScore: false,
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 0,
          }),
        {
          message: validationMessages.passwordInvalidFormat,
        }
      ),
  });

export default getSchema;
