import { z } from 'zod';

type ValidationMessages = {
  usernameEmpty: string;
  passwordEmpty: string;
};

const getSchema = (validationMessages: ValidationMessages) =>
  z.object({
    username: z.string().min(1, { message: validationMessages.usernameEmpty }),
    password: z.string().min(1, { message: validationMessages.passwordEmpty }),
  });

export default getSchema;
